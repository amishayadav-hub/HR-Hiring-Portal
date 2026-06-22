import { NextRequest, NextResponse } from "next/server";

// Server-side only — key is never exposed to the browser
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

// Pull a file id out of common Google Drive link shapes
function extractDriveId(url: string): string | null {
  if (!url) return null;
  const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

// Try to download the resume as a PDF (base64). Returns null if not a real PDF.
async function fetchResumePdf(resumeLink: string): Promise<string | null> {
  try {
    const id = extractDriveId(resumeLink);
    const url = id
      ? `https://drive.google.com/uc?export=download&id=${id}`
      : resumeLink;
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Validate the magic header so we don't send an HTML error page to the model
    if (buf.subarray(0, 5).toString("latin1").startsWith("%PDF")) {
      return buf.toString("base64");
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not configured. Add it to .env.local and restart the dev server." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const {
      resumeLink = "",
      candidateName = "",
      jobTitle = "",
      jobDescription = "",
      jobSkills = [],
      coverLetter = "",
      customFieldValues = {}
    } = body ?? {};

    const skillsList: string[] = Array.isArray(jobSkills) ? jobSkills : [];
    const pdfBase64 = resumeLink ? await fetchResumePdf(resumeLink) : null;

    const fieldText = Object.entries(customFieldValues || {})
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
      .join("\n");

    const prompt = `You are an expert technical recruiter screening a candidate for the role of "${jobTitle}".

Job description:
${jobDescription || "(not provided)"}

Required/Preferred skills for this role:
${skillsList.length ? skillsList.join(", ") : "(none specified)"}

Candidate name: ${candidateName}
Cover letter: ${coverLetter || "(none)"}
Additional application answers:
${fieldText || "(none)"}

${pdfBase64
  ? "The candidate's resume is attached as a PDF. Base your assessment primarily on the resume."
  : "No resume file could be read; base your assessment on the information above only."}

Tasks:
1. Write a concise 4-6 sentence professional summary of the candidate, focused on experience, key skills, education and fit for this specific role.
2. From the listed required/preferred skills, decide which the candidate clearly demonstrates (matchedSkills) and which are missing or not evidenced (missingSkills). Only use skills from the provided list.
3. matchPercentage = round(100 * matchedSkills.length / total listed skills). If no skills were listed, estimate overall fit from 0-100.
Respond strictly as JSON.`;

    const parts: GeminiPart[] = [{ text: prompt }];
    if (pdfBase64) {
      parts.push({ inline_data: { mime_type: "application/pdf", data: pdfBase64 } });
    }

    const requestBody = JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            summary: { type: "STRING" },
            matchPercentage: { type: "INTEGER" },
            matchedSkills: { type: "ARRAY", items: { type: "STRING" } },
            missingSkills: { type: "ARRAY", items: { type: "STRING" } }
          },
          required: ["summary", "matchPercentage", "matchedSkills", "missingSkills"]
        }
      }
    });

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

    // Retry transient rate-limit (429) / overloaded (503) errors with backoff
    let geminiRes: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      geminiRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody
      });
      if (geminiRes.status !== 429 && geminiRes.status !== 503) break;
      if (attempt < 2) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }

    if (!geminiRes || !geminiRes.ok) {
      const status = geminiRes?.status ?? 500;
      if (status === 429) {
        return NextResponse.json(
          {
            error:
              "Gemini rate limit / quota reached (429). The free tier allows only a few requests per minute/day. Wait a minute and try again, or check your key's quota at aistudio.google.com/apikey."
          },
          { status: 429 }
        );
      }
      const errText = geminiRes ? await geminiRes.text() : "no response";
      return NextResponse.json(
        { error: `Gemini API error (${status}): ${errText.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return NextResponse.json({ error: "Empty response from Gemini" }, { status: 502 });
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 502 });
    }

    return NextResponse.json({ ...parsed, usedResume: !!pdfBase64 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 }
    );
  }
}

/**
 * Google Apps Script for HR Portal - Resume Upload & Interview Scheduling
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to https://script.google.com
 * 2. Create a new project
 * 3. Copy and paste this entire code
 * 4. Click "Deploy" > "New deployment"
 * 5. Select type: "Web app"
 * 6. Set "Execute as": "Me"
 * 7. Set "Who has access": "Anyone"
 * 8. Click "Deploy" and authorize the app
 * 9. Copy the Web app URL
 * 10. Add it to your .env.local file as NEXT_PUBLIC_GOOGLE_SCRIPT_URL
 *
 * OPTIONAL: Create a specific folder in Drive for resumes
 * - Create a folder in Google Drive called "HR Portal Resumes"
 * - Replace FOLDER_ID below with your folder's ID (from the URL)
 */

// Optional: Specific folder ID to store resumes (leave empty to use root)
const FOLDER_ID = ""; // e.g., "1abc123XYZ..."

// Your company name for emails
const COMPANY_NAME = "Anveshan Farm";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Check if this is an interview invite request
    if (data.action === "sendInterviewInvite") {
      return handleInterviewInvite(data);
    }

    // Check if this is a feedback reminder request
    if (data.action === "sendFeedbackReminder") {
      return handleFeedbackReminder(data);
    }

    // Default: Handle file upload
    return handleFileUpload(data);

  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({
        success: false,
        error: error.toString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle file upload to Google Drive
function handleFileUpload(data) {
  const { fileName, mimeType, data: base64Data } = data;

  // Decode base64 data
  const blob = Utilities.newBlob(
    Utilities.base64Decode(base64Data),
    mimeType,
    fileName
  );

  // Get folder (use specific folder or root)
  let folder;
  if (FOLDER_ID) {
    folder = DriveApp.getFolderById(FOLDER_ID);
  } else {
    // Create "HR Portal Resumes" folder if it doesn't exist
    const folders = DriveApp.getFoldersByName("HR Portal Resumes");
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder("HR Portal Resumes");
    }
  }

  // Add timestamp to filename to avoid duplicates
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const uniqueFileName = `${timestamp}_${fileName}`;

  // Create file in the folder
  const file = folder.createFile(blob);
  file.setName(uniqueFileName);

  // Make file viewable by anyone with link
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  // Get shareable link
  const fileUrl = file.getUrl();

  return ContentService.createTextOutput(
    JSON.stringify({
      success: true,
      fileUrl: fileUrl,
      fileId: file.getId(),
      fileName: uniqueFileName
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

// Handle interview invite email
function handleInterviewInvite(data) {
  const {
    candidateName,
    candidateEmail,
    jobTitle,
    roundName,
    scheduledAt,
    duration,
    meetingLink,
    interviewerName,
    interviewerEmail
  } = data;

  const interviewDate = new Date(scheduledAt);
  const formattedDate = Utilities.formatDate(
    interviewDate,
    Session.getScriptTimeZone(),
    "EEEE, MMMM d, yyyy 'at' h:mm a"
  );

  // Email to candidate
  const candidateSubject = `Interview Invitation: ${roundName} for ${jobTitle} at ${COMPANY_NAME}`;
  const candidateBody = `
Dear ${candidateName},

We are pleased to invite you for an interview for the position of ${jobTitle} at ${COMPANY_NAME}.

Interview Details:
-----------------
Round: ${roundName}
Date & Time: ${formattedDate}
Duration: ${duration} minutes
Interviewer: ${interviewerName}
${meetingLink ? `Meeting Link: ${meetingLink}` : ''}

Please confirm your availability by replying to this email.

${meetingLink ? `
To join the video interview:
1. Click on the meeting link above at the scheduled time
2. Ensure you have a stable internet connection
3. Test your camera and microphone beforehand
` : ''}

We look forward to speaking with you!

Best regards,
HR Team
${COMPANY_NAME}
  `.trim();

  // Email to interviewer
  const interviewerSubject = `Interview Scheduled: ${roundName} with ${candidateName} for ${jobTitle}`;
  const interviewerBody = `
Hi ${interviewerName},

An interview has been scheduled for you.

Interview Details:
-----------------
Candidate: ${candidateName}
Position: ${jobTitle}
Round: ${roundName}
Date & Time: ${formattedDate}
Duration: ${duration} minutes
${meetingLink ? `Meeting Link: ${meetingLink}` : ''}

Candidate Contact: ${candidateEmail}

Please review the candidate's profile before the interview.

Best regards,
HR Portal
  `.trim();

  try {
    // Send email to candidate
    GmailApp.sendEmail(candidateEmail, candidateSubject, candidateBody);

    // Send email to interviewer
    GmailApp.sendEmail(interviewerEmail, interviewerSubject, interviewerBody);

    // Create calendar event if Google Calendar is enabled
    try {
      const endTime = new Date(interviewDate.getTime() + duration * 60000);
      const event = CalendarApp.getDefaultCalendar().createEvent(
        `Interview: ${candidateName} - ${roundName} (${jobTitle})`,
        interviewDate,
        endTime,
        {
          description: `Interview with ${candidateName} for ${jobTitle}\n\nRound: ${roundName}\n${meetingLink ? `Meeting Link: ${meetingLink}` : ''}`,
          guests: `${candidateEmail},${interviewerEmail}`,
          sendInvites: true
        }
      );

      if (meetingLink) {
        event.setLocation(meetingLink);
      }
    } catch (calError) {
      console.log("Calendar event creation failed:", calError);
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        success: true,
        message: "Interview invites sent successfully"
      })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (emailError) {
    return ContentService.createTextOutput(
      JSON.stringify({
        success: false,
        error: "Failed to send emails: " + emailError.toString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle feedback reminder email
function handleFeedbackReminder(data) {
  const {
    interviewerName,
    interviewerEmail,
    candidateName,
    jobTitle,
    roundName,
    feedbackUrl
  } = data;

  const subject = `Feedback Reminder: ${roundName} with ${candidateName}`;
  const body = `
Hi ${interviewerName},

This is a reminder to submit your feedback for the interview you conducted.

Interview Details:
-----------------
Candidate: ${candidateName}
Position: ${jobTitle}
Round: ${roundName}

Please submit your feedback as soon as possible to help the hiring team make a decision.

${feedbackUrl ? `Submit feedback here: ${feedbackUrl}` : 'Please log in to the HR Portal to submit your feedback.'}

Thank you!

Best regards,
HR Portal
  `.trim();

  try {
    GmailApp.sendEmail(interviewerEmail, subject, body);

    return ContentService.createTextOutput(
      JSON.stringify({
        success: true,
        message: "Feedback reminder sent successfully"
      })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({
        success: false,
        error: "Failed to send reminder: " + error.toString()
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// Required for CORS
function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({ status: "OK", message: "HR Portal API - Resume Upload & Interview Scheduling" })
  ).setMimeType(ContentService.MimeType.JSON);
}

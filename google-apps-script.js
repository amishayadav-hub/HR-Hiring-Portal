/**
 * Google Apps Script for HR Portal
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to https://script.google.com
 * 2. Create a new project
 * 3. Copy and paste this entire code
 * 4. Click Deploy > New Deployment
 * 5. Select "Web app" as type
 * 6. Set "Execute as" to your account
 * 7. Set "Who has access" to "Anyone"
 * 8. Click Deploy and copy the URL
 * 9. Paste the URL in .env.local as NEXT_PUBLIC_GOOGLE_SCRIPT_URL
 *
 * REQUIRED PERMISSIONS:
 * - Google Calendar API (for creating events with Meet)
 * - Gmail API (for sending emails)
 */

// Main entry point for POST requests
function doPost(e) {
  try {
    // Handle both JSON and text/plain content types
    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseError) {
      // If parsing fails, try to extract from text
      data = JSON.parse(e.postData.contents);
    }

    const action = data.action;

    let result;

    switch(action) {
      case 'createInterviewEvent':
        result = createInterviewEvent(data);
        break;
      case 'uploadResume':
        result = handleResumeUpload(data);
        break;
      case 'sendInterviewInvite':
        // Legacy action - also create calendar event
        result = createInterviewEvent(data);
        break;
      case 'sendRejectionEmail':
        result = sendRejectionEmail(data);
        break;
      default:
        result = { success: false, error: 'Unknown action' };
    }

    // Return JSON response with CORS headers
    const output = ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

    return output;

  } catch (error) {
    console.error('doPost error:', error);
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        error: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle GET requests (for testing)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'HR Portal Google Apps Script is running',
      version: '2.1',
      features: ['createInterviewEvent', 'uploadResume', 'sendRejectionEmail']
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Create a Google Calendar event with Google Meet
 * Sends calendar invites to candidate and all interviewers
 */
function createInterviewEvent(data) {
  const {
    candidateName,
    candidateEmail,
    jobTitle,
    roundName,
    scheduledAt,
    duration,
    interviewers
  } = data;

  // Support legacy format (single interviewer)
  let interviewersList = interviewers;
  if (!interviewersList && data.interviewerEmail) {
    interviewersList = [{
      name: data.interviewerName || 'Interviewer',
      email: data.interviewerEmail,
      role: ''
    }];
  }

  // Parse the date
  const startTime = new Date(scheduledAt);
  const endTime = new Date(startTime.getTime() + duration * 60000);

  // Create event title
  const eventTitle = `Interview: ${candidateName} - ${roundName} (${jobTitle})`;

  // Create interviewer list for description
  const interviewerNames = interviewersList.map(i =>
    i.role ? `${i.name} (${i.role})` : i.name
  ).join(', ');

  // Create event description
  const description = `
Interview Details:
-----------------
Candidate: ${candidateName}
Position: ${jobTitle}
Round: ${roundName}
Interviewer(s): ${interviewerNames}

Duration: ${duration} minutes

This interview was scheduled via HR Portal.
Google Meet link is automatically included in this calendar invite.
  `.trim();

  // Create guest list (candidate + all interviewers)
  const guestEmails = [candidateEmail, ...interviewersList.map(i => i.email)].join(',');

  try {
    // Create calendar event with Google Meet
    const event = CalendarApp.getDefaultCalendar().createEvent(
      eventTitle,
      startTime,
      endTime,
      {
        description: description,
        guests: guestEmails,
        sendInvites: true
      }
    );

    // Add Google Meet conferencing
    // Note: This requires Calendar API advanced service to be enabled
    try {
      const eventId = event.getId().split('@')[0];
      const calendarId = 'primary';

      // Use Calendar Advanced Service for Meet link
      const conferenceData = {
        createRequest: {
          requestId: eventId + '_' + Date.now(),
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      };

      // Update event with conference data
      const updatedEvent = Calendar.Events.patch(
        {
          conferenceData: conferenceData
        },
        calendarId,
        eventId,
        {
          conferenceDataVersion: 1
        }
      );

      const meetLink = updatedEvent.conferenceData?.entryPoints?.[0]?.uri || '';

      // Send additional email notifications
      sendInterviewEmails(data, meetLink);

      return {
        success: true,
        eventId: eventId,
        meetLink: meetLink,
        message: 'Calendar event created with Google Meet'
      };

    } catch (meetError) {
      // If Meet creation fails, still return success for the event
      console.log('Meet creation error:', meetError);

      // Send emails without Meet link
      sendInterviewEmails(data, '');

      return {
        success: true,
        eventId: event.getId(),
        meetLink: '',
        message: 'Calendar event created (Meet link generation requires Calendar API Advanced Service)'
      };
    }

  } catch (error) {
    console.error('Error creating event:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Send email notifications for the interview
 */
function sendInterviewEmails(data, meetLink) {
  const {
    candidateName,
    candidateEmail,
    jobTitle,
    roundName,
    scheduledAt,
    duration,
    interviewers
  } = data;

  // Support legacy format
  let interviewersList = interviewers;
  if (!interviewersList && data.interviewerEmail) {
    interviewersList = [{
      name: data.interviewerName || 'Interviewer',
      email: data.interviewerEmail,
      role: ''
    }];
  }

  const startTime = new Date(scheduledAt);
  const formattedDate = Utilities.formatDate(startTime, Session.getScriptTimeZone(), 'EEEE, MMMM d, yyyy');
  const formattedTime = Utilities.formatDate(startTime, Session.getScriptTimeZone(), 'h:mm a');

  // Create interviewer list string
  const interviewerNames = interviewersList.map(i =>
    i.role ? `${i.name} (${i.role})` : i.name
  ).join(', ');

  // Email to Candidate
  const candidateSubject = `Interview Scheduled: ${roundName} for ${jobTitle}`;
  const candidateBody = `
Dear ${candidateName},

Your interview has been scheduled for the ${jobTitle} position.

Interview Details:
- Round: ${roundName}
- Date: ${formattedDate}
- Time: ${formattedTime}
- Duration: ${duration} minutes
- Interviewer(s): ${interviewerNames}
${meetLink ? `- Google Meet Link: ${meetLink}` : '- Please check your calendar invite for the meeting link'}

Important Notes:
- Please join the meeting 5 minutes before the scheduled time
- Ensure you have a stable internet connection
- Keep your resume and any relevant documents handy

If you need to reschedule, please contact us at the earliest.

Best of luck!

Best Regards,
HR Team
  `.trim();

  try {
    // Send to candidate
    GmailApp.sendEmail(candidateEmail, candidateSubject, candidateBody);

    // Send to each interviewer
    interviewersList.forEach(function(interviewer) {
      const interviewerSubject = `Interview Reminder: ${candidateName} - ${roundName}`;
      const interviewerBody = `
Hi ${interviewer.name},

You have an interview scheduled with a candidate.

Interview Details:
- Candidate: ${candidateName}
- Position: ${jobTitle}
- Round: ${roundName}
- Date: ${formattedDate}
- Time: ${formattedTime}
- Duration: ${duration} minutes
- Other Interviewer(s): ${interviewersList.filter(i => i.email !== interviewer.email).map(i => i.name).join(', ') || 'None'}
${meetLink ? `- Google Meet Link: ${meetLink}` : '- Please check your calendar invite for the meeting link'}

Please review the candidate's profile before the interview.

Thank you,
HR Portal
      `.trim();

      GmailApp.sendEmail(interviewer.email, interviewerSubject, interviewerBody);
    });

    return true;
  } catch (error) {
    console.error('Error sending emails:', error);
    return false;
  }
}

/**
 * Send an automatic rejection email to a candidate
 */
function sendRejectionEmail(data) {
  const {
    candidateName,
    candidateEmail,
    jobTitle,
    companyName
  } = data;

  if (!candidateEmail) {
    return { success: false, error: 'Candidate email is required' };
  }

  const company = companyName || 'Anveshan';
  const role = jobTitle || 'the role';

  const subject = `Update on your application for ${role} at ${company}`;
  const body = `
Dear ${candidateName || 'Candidate'},

Thank you for taking the time to apply for the ${role} position at ${company} and for sharing your background with us.

After careful consideration, we have decided not to move forward with your application at this time. This was a difficult decision, as we received many strong applications.

Please don't be discouraged. We genuinely appreciate your interest in ${company}, and we encourage you to apply for future openings that match your skills and experience. We will keep your profile on record.

We wish you the very best in your job search and future career.

Warm regards,
HR Team
${company}
  `.trim();

  try {
    GmailApp.sendEmail(candidateEmail, subject, body);
    return { success: true, message: 'Rejection email sent to ' + candidateEmail };
  } catch (error) {
    console.error('Error sending rejection email:', error);
    return { success: false, error: error.toString() };
  }
}

/**
 * Handle resume upload to Google Drive
 * (Existing functionality)
 */
function handleResumeUpload(data) {
  const { fileName, fileData, mimeType, candidateName, jobTitle } = data;

  try {
    // Get or create HR Resumes folder
    let folder;
    const folders = DriveApp.getFoldersByName('HR Portal Resumes');
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder('HR Portal Resumes');
    }

    // Decode base64 file data
    const decodedFile = Utilities.base64Decode(fileData);
    const blob = Utilities.newBlob(decodedFile, mimeType, fileName);

    // Create file in Drive
    const file = folder.createFile(blob);

    // Set file name with candidate info
    const newFileName = `${candidateName} - ${jobTitle} - ${fileName}`;
    file.setName(newFileName);

    // Make file viewable with link
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return {
      success: true,
      fileId: file.getId(),
      fileUrl: file.getUrl(),
      fileName: newFileName
    };

  } catch (error) {
    console.error('Error uploading resume:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

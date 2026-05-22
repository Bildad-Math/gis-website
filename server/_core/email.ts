import { ENV } from "./env";

/**
 * Email service helper for sending confirmations and admin alerts
 * Supports Resend, SendGrid, Mailgun, and AWS SES
 */

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

function getPublicSiteUrl() {
  const raw = ENV.publicSiteUrl?.trim();
  if (!raw) return "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/**
 * Send email using the configured email service
 */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  if (!ENV.emailServiceApiKey || !ENV.emailFromAddress) {
    console.warn("[Email] Email service not configured. Skipping email send.");
    return false;
  }

  try {
    // Detect email service based on API key format or environment
    // Resend API keys start with "re_"
    if (ENV.emailServiceApiKey.startsWith("re_")) {
      return await sendViaResend(payload);
    }
    
    // SendGrid API keys are long alphanumeric strings
    if (ENV.emailServiceApiKey.length > 50) {
      return await sendViaSendGrid(payload);
    }

    console.warn("[Email] Could not detect email service. Skipping email send.");
    return false;
  } catch (error) {
    console.error("[Email] Failed to send email:", error);
    return false;
  }
}

/**
 * Send via Resend (https://resend.com)
 */
async function sendViaResend(payload: EmailPayload): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.emailServiceApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: ENV.emailFromAddress,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        reply_to: payload.replyTo,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("[Email/Resend] Error:", error);
      return false;
    }

    console.log("[Email/Resend] Email sent successfully to", payload.to);
    return true;
  } catch (error) {
    console.error("[Email/Resend] Failed:", error);
    return false;
  }
}

/**
 * Send via SendGrid (https://sendgrid.com)
 */
async function sendViaSendGrid(payload: EmailPayload): Promise<boolean> {
  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.emailServiceApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: payload.to }],
            subject: payload.subject,
          },
        ],
        from: { email: ENV.emailFromAddress },
        content: [
          {
            type: "text/html",
            value: payload.html,
          },
        ],
        reply_to: payload.replyTo ? { email: payload.replyTo } : undefined,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("[Email/SendGrid] Error:", error);
      return false;
    }

    console.log("[Email/SendGrid] Email sent successfully to", payload.to);
    return true;
  } catch (error) {
    console.error("[Email/SendGrid] Failed:", error);
    return false;
  }
}

/**
 * Send user confirmation email
 */
export async function sendConfirmationEmail(
  userEmail: string,
  submissionType: string,
  userName: string,
  details: Record<string, string>
): Promise<boolean> {
  const publicSiteUrl = getPublicSiteUrl();
  const typeLabel = {
    consultation: "Consultation Booking",
    proposal: "Proposal Request",
    eventRegistration: "Event Registration",
    contact: "Contact Form",
    sponsorship: "Sponsorship Enquiry",
    hostEvent: "Host Event Enquiry",
    jobApplication: "Job Application",
    newsletter: "Newsletter Subscription",
  }[submissionType] || "Submission";

  const detailsMarkup = Object.entries(details)
    .map(
      ([key, value]) =>
        `<tr><td style="padding:10px;border:1px solid #d6eadb;background:#f8fcf9;font-weight:600;color:#124233;">${key}</td><td style="padding:10px;border:1px solid #d6eadb;color:#0A1A12;">${value}</td></tr>`
    )
    .join("");

  const receiptNumber = details["Receipt Number"];
  const receiptStatus = details["Request Status"] || "Received";
  const receiptBlock = receiptNumber
    ? `<div style="margin:18px 0;padding:14px;border:1px solid #bfe0c5;background:#f3faf5;border-radius:8px;">
         <p style="margin:0 0 6px;font-weight:700;color:#124233;">Submission Receipt</p>
         <p style="margin:0;font-size:13px;color:#1b4332;">
           <strong>Receipt No:</strong> ${receiptNumber}<br/>
           <strong>Status:</strong> ${receiptStatus} — pending GIS follow-up.
         </p>
       </div>`
    : "";

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; background: #f5faf6; }
          .container { max-width: 680px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0A1A12 0%, #1A6B5C 100%); color: #F5F0E8; padding: 26px; border-radius: 10px 10px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { background: #ffffff; padding: 24px; border-radius: 0 0 10px 10px; border: 1px solid #d6eadb; border-top: none; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ ${typeLabel} Received</h1>
            <p style="margin:8px 0 0;opacity:0.9;">Global Impactive Solutions (GIS) Ltd</p>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>Thank you for your ${typeLabel.toLowerCase()}. We have received your submission and our team is already processing it.</p>
            
            ${receiptBlock}

            <table style="width:100%;border-collapse:collapse;margin:18px 0;">
              <tr>
                <td style="padding:10px;border:1px solid #d6eadb;background:#eaf6ee;font-weight:700;color:#124233;">Submission Type</td>
                <td style="padding:10px;border:1px solid #d6eadb;color:#0A1A12;">${typeLabel}</td>
              </tr>
              ${detailsMarkup}
            </table>

            <p>Our team will be in touch within 1 business day. If you have any questions in the meantime, reply to this email chain with your request details.</p>

            <p style="margin-top: 30px; color: #999; font-size: 14px;">
              Best regards,<br>
              <strong>Global Impactive Solutions (GIS) Ltd</strong><br>
              Nairobi, Kenya<br>
              <a href="${publicSiteUrl}" style="color: #1A6B5C; text-decoration: none;">${publicSiteUrl}</a>
            </p>
          </div>
          <div class="footer">
            <p>This is an automated confirmation email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: userEmail,
    subject: `Confirmation: ${typeLabel} Received`,
    html,
  });
}

/**
 * Send admin alert email
 */
export async function sendAdminAlert(
  submissionType: string,
  userName: string,
  userEmail: string,
  details: Record<string, string>
): Promise<boolean> {
  const publicSiteUrl = getPublicSiteUrl();
  const recipients = ENV.adminEmailAddresses.length > 0
    ? ENV.adminEmailAddresses
    : ENV.adminEmailAddress
      ? [ENV.adminEmailAddress]
      : [];

  if (recipients.length === 0) {
    console.warn("[Email] Admin email not configured. Skipping admin alert.");
    return false;
  }

  const typeLabel = {
    consultation: "Consultation Booking",
    proposal: "Proposal Request",
    eventRegistration: "Event Registration",
    contact: "Contact Form",
    sponsorship: "Sponsorship Enquiry",
    hostEvent: "Host Event Enquiry",
    jobApplication: "Job Application",
    newsletter: "Newsletter Subscription",
  }[submissionType] || "Submission";

  const adminDetailsMarkup = Object.entries(details)
    .map(
      ([key, value]) =>
        `<tr><td style="padding:10px;border:1px solid #d6eadb;background:#f8fcf9;font-weight:600;color:#124233;">${key}</td><td style="padding:10px;border:1px solid #d6eadb;color:#0A1A12;">${value}</td></tr>`
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; background: #f5faf6; }
          .container { max-width: 680px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg,#0A1A12,#1A6B5C); color: #F5F0E8; padding: 20px; border-radius: 10px 10px 0 0; }
          .header h1 { margin: 0; font-size: 20px; }
          .content { background: #ffffff; padding: 20px; border-radius: 0 0 10px 10px; border: 1px solid #d6eadb; border-top: none; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #999; }
          .timestamp { color: #999; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 New ${typeLabel}</h1>
            <p style="margin:8px 0 0;opacity:0.9;">GIS Admin Notification</p>
          </div>
          <div class="content">
            <p><strong>Submission Type:</strong> ${typeLabel}</p>
            <p><strong>Submitted by:</strong> ${userName}</p>
            <p><strong>Email:</strong> <a href="mailto:${userEmail}">${userEmail}</a></p>

            <h3 style="margin-top: 20px; color: #124233;">Submission Details</h3>
            <table style="width:100%;border-collapse:collapse;margin:10px 0 16px;">
              ${adminDetailsMarkup}
            </table>

            <p style="margin-top: 20px;">
              <a href="${publicSiteUrl}/admin" style="display: inline-block; background: #1A6B5C; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600;">View in Admin Dashboard</a>
            </p>
          </div>
          <div class="footer">
            <p class="timestamp">Sent at ${new Date().toLocaleString()}</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const results = await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: `[GIS] New ${typeLabel}: ${userName}`,
        html,
      })
    )
  );

  return results.some(Boolean);
}

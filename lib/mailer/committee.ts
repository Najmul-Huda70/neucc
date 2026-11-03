import { transporter, logoAttachment, clubHeaderAndFooter, FROM_ADDRESS } from "./_config";

/**
 * Sends a transition notice to users whose role reverted to MEMBER
 * when a new committee year is formed and the previous one is closed
 */
export async function sendCommitteeClosedNotification(emails: string[]) {
  if (!emails || emails.length === 0) return;

  const content = `
    <h3 style="color: #d9534f; margin-top: 0; font-size: 18px;">Committee Transition Notice</h3>
    <p style="font-size: 15px; color: #334155;">Dear Member,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.5;">
      A new executive committee year has been officially formed at Netrokona University Computer Club. As per organizational policy, the previous committee term has ended.
    </p>
    
    <div style="background-color: #fef2f2; padding: 16px; border-left: 4px solid #ef4444; border-radius: 6px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #991b1b; line-height: 1.6;">
        <strong>Your Account Status Update:</strong><br/>
        • Your previous Admin/Moderator post has been archived and set to <strong>DEACTIVATED</strong>.<br/>
        • Your account role has been updated to <strong>MEMBER</strong>.
      </p>
    </div>

    <p style="font-size: 14px; color: #475569;">Thank you for your valuable contributions and service during your term.</p>
    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
      If you have any questions, please contact the current administration via official email.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: emails,
    subject: "Notice: Committee Closed & Role Status Updated - NEU Computer Club",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}


import { transporter, logoAttachment, clubHeaderAndFooter, FROM_ADDRESS } from "./_config";

// * Send committee transition and role reversion notice
export async function sendCommitteeClosedNotification(emails: string[]) {
  if (!emails || emails.length === 0) return;

  const content = `
    <h2 style="color: #b91c1c; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Committee Transition Notice</h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Dear Member,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      A new executive committee year has been officially formed at Netrokona University Computer Club. As per organizational policy, the previous committee term has ended.
    </p>
    
    <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-left: 4px solid #ef4444; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #991b1b; line-height: 1.6;">
        <strong>Your Account Status Update:</strong><br/>
        • Your previous Admin/Moderator post has been archived and set to <strong>DEACTIVATED</strong>.<br/>
        • Your account role has been updated to <strong>MEMBER</strong>.
      </p>
    </div>

    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 16px 0;">
      Thank you for your valuable contributions and service during your term.
    </p>
    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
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

import { transporter, logoAttachment, clubHeaderAndFooter, FROM_ADDRESS } from "./_config";

interface SendOtpEmailOptions {
  email: string;
  name: string;
  otp: string;
}

interface SendLoginAlertOptions {
  email: string;
  name: string;
  ip: string;
  userAgent: string;
  time?: string;
}

// * Send password reset OTP verification email
export async function sendPasswordResetOtpEmail({ email, name, otp }: SendOtpEmailOptions) {
  const content = `
    <h2 style="color: #0f172a; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Password Reset Verification Code</h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      We received a request to reset the password for your NEU Computer Club account. Use the verification code below to proceed:
    </p>
    
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #288C83; border-radius: 8px; padding: 22px; margin: 20px 0; text-align: center;">
      <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #288C83; font-family: monospace;">
        ${otp}
      </span>
      <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;">
        This OTP is valid for <strong>2 minutes</strong>.
      </p>
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      ⚠️ If you did not request a password reset, please ignore this email or notify administration if you suspect unauthorized activity.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: "Your Password Reset OTP - NEU Computer Club",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// * Send registration email verification OTP
export async function sendMembershipOtpEmail({ email, otp }: { email: string; otp: string }) {
  const content = `
    <h2 style="color: #0f172a; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Membership Email Verification Code</h2>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      Use the following verification code to verify your email address for membership registration:
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #288C83; border-radius: 8px; padding: 22px; margin: 20px 0; text-align: center;">
      <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #288C83; font-family: monospace;">
        ${otp}
      </span>
      <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;">
        This code will expire in <strong>5 minutes</strong>.
      </p>
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      ⚠️ If you did not request this, please ignore this email.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: "Email Verification Code - Membership Application",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// * Send pending membership approval email
export async function sendMembershipPendingEmail(toEmail: string, name: string) {
  try {
    const content = `
      <h2 style="color: #0f172a; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Membership Application Received</h2>
      <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
        Thank you for submitting your membership request to the NEU Computer Club. Your application has been received successfully and is currently <strong>pending admin approval</strong>.
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #288C83; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.6;">
          Please wait while an administrator reviews your application. You will be notified once your account is activated.
        </p>
        <p style="margin: 10px 0 0 0; font-size: 13px; color: #64748b;">
          If you have any urgent queries, feel free to contact us at <strong>computerclub@gmail.com</strong>.
        </p>
      </div>

      <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
        If you did not submit this membership application, please ignore this email or notify administration immediately.
      </p>
    `;

    await transporter.sendMail({
      from: FROM_ADDRESS,
      to: toEmail,
      subject: "Membership Request Submitted - NEU Computer Club",
      html: clubHeaderAndFooter(content),
      attachments: [logoAttachment],
    });

    return { success: true };
  } catch (error) {
    // ! Handle send pending membership email error
    console.error("Error sending membership pending email:", error);
    return { success: false, error };
  }
}

// * Send security alert for new login
export async function sendLoginAlertEmail({
  email,
  name,
  ip,
  userAgent,
  time = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "medium" }),
}: SendLoginAlertOptions) {
  try {
    const content = `
      <h2 style="color: #b45309; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Security Alert: New Login Detected</h2>
      <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
        Your NEU Computer Club account was just signed in to from a new IP address or device:
      </p>

      <div style="background-color: #fffbe0; border: 1px solid #fef08a; border-left: 4px solid #f59e0b; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #78350f;">
          <strong>Date &amp; Time:</strong> ${time} (BST)
        </p>
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #78350f;">
          <strong>IP Address:</strong> <code style="background: #fef3c7; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${ip}</code>
        </p>
        <p style="margin: 0; font-size: 13px; color: #92400e; word-break: break-all;">
          <strong>Browser / Device:</strong> ${userAgent}
        </p>
      </div>

      <p style="font-size: 13px; color: #475569; line-height: 1.6; margin: 16px 0 0 0;">
        If this was you, you can safely disregard this email.
      </p>
      <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px 16px; margin-top: 16px;">
        <p style="margin: 0; font-size: 13px; color: #b91c1c; font-weight: 600; line-height: 1.5;">
          ⚠️ If you did NOT initiate this sign-in, someone else may have accessed your account. Please log in immediately, change your password, and report this to club administration.
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: FROM_ADDRESS,
      to: email,
      subject: "Security Alert: New Login to Your Account - NEU Computer Club",
      html: clubHeaderAndFooter(content),
      attachments: [logoAttachment],
    });

    return { success: true };
  } catch (error) {
    // ! Handle send login alert email error
    console.error("Error sending login alert email:", error);
    return { success: false, error };
  }
}

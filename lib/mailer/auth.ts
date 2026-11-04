import { transporter, logoAttachment, clubHeaderAndFooter, FROM_ADDRESS } from "./_config";

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Password Reset OTP ───────────────────────────────────────────────────────

/**
 * Sends a Password Reset OTP email to the user
 */
export async function sendPasswordResetOtpEmail({ email, name, otp }: SendOtpEmailOptions) {
  const content = `
    <h3 style="color: #0f172a; margin-top: 0; font-size: 18px;">Password Reset Verification Code</h3>
    <p style="font-size: 15px; color: #334155;">Hello <strong>${name}</strong>,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.5;">
      We received a request to reset the password for your NEU Computer Club account. Use the OTP code below to proceed:
    </p>
    
    <!-- OTP Display Box -->
    <div style="background-color: #f8fafc; padding: 20px; border-left: 4px solid #288C83; border-radius: 6px; margin: 20px 0; text-align: center;">
      <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #288C83; font-family: monospace;">
        ${otp}
      </span>
      <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;">
        This OTP is valid for <strong>2 minutes</strong>.
      </p>
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
      ⚠️ If you did not request a password reset, please ignore this email or notify administration if you suspect unauthorized activity.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: "🔐 Your Password Reset OTP - NEU Computer Club",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// ─── Membership OTP ───────────────────────────────────────────────────────────

/**
 * Sends a 6-digit email verification OTP for membership registration
 */
export async function sendMembershipOtpEmail({ email, otp }: { email: string; otp: string }) {
  const content = `
    <h3 style="color: #0f172a; margin-top: 0; font-size: 18px;">Membership Email Verification Code</h3>
    <p style="font-size: 14px; color: #475569; line-height: 1.5;">
      Use the following OTP to verify your email address for membership registration:
    </p>

    <!-- OTP Display Box -->
    <div style="background-color: #f8fafc; padding: 20px; border-left: 4px solid #288C83; border-radius: 6px; margin: 20px 0; text-align: center;">
      <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #288C83; font-family: monospace;">
        ${otp}
      </span>
      <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;">
        This code will expire in <strong>5 minutes</strong>.
      </p>
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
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

// ─── Membership Pending Approval ──────────────────────────────────────────────

/**
 * Sends a confirmation email after a successful membership application submission
 */
export async function sendMembershipPendingEmail(toEmail: string, name: string) {
  try {
    const content = `
      <h3 style="color: #0f172a; margin-top: 0; font-size: 18px;">Membership Application Received</h3>
      <p style="font-size: 15px; color: #334155;">Hello <strong>${name}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.5;">
        Thank you for submitting your membership request to the NEU Computer Club. Your application has been received successfully and is currently <strong>pending admin approval</strong>.
      </p>
      
      <!-- Info Highlight Box -->
      <div style="background-color: #f8fafc; padding: 20px; border-left: 4px solid #288C83; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">
          Please wait while an administrator reviews your application. You will be notified once your account is activated.
        </p>
        <p style="margin: 12px 0 0 0; font-size: 13px; color: #64748b;">
          If you have any urgent queries, feel free to contact us at <strong>computerclub@neu.ac.bd</strong>.
        </p>
      </div>

      <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
        ℹ️ If you did not submit this membership application, please ignore this email or notify administration immediately.
      </p>
    `;

    await transporter.sendMail({
      from: FROM_ADDRESS,
      to: toEmail,
      subject: "🎉 Membership Request Submitted - NEU Computer Club",
      html: clubHeaderAndFooter(content),
      attachments: [logoAttachment],
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending membership pending email:", error);
    return { success: false, error };
  }
}

// ─── New Device / IP Login Alert ──────────────────────────────────────────────

/**
 * Sends a Security Alert email when an account login occurs from a new device or IP address.
 */
export async function sendLoginAlertEmail({
  email,
  name,
  ip,
  userAgent,
  time = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "medium" }),
}: SendLoginAlertOptions) {
  try {
    const content = `
      <h3 style="color: #b45309; margin-top: 0; font-size: 18px;">🔔 Security Alert: New Login Detected</h3>
      <p style="font-size: 15px; color: #334155;">Hello <strong>${name}</strong>,</p>
      <p style="font-size: 14px; color: #475569; line-height: 1.5;">
        Your NEU Computer Club account was just signed in to from a new IP address or device:
      </p>

      <!-- Details Box -->
      <div style="background-color: #fffbe0; padding: 18px; border-left: 4px solid #f59e0b; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #78350f;">
          <strong>Date & Time:</strong> ${time} (BST)
        </p>
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #78350f;">
          <strong>IP Address:</strong> <code style="background: #fef3c7; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${ip}</code>
        </p>
        <p style="margin: 0; font-size: 13px; color: #92400e; word-break: break-all;">
          <strong>Browser / Device:</strong> ${userAgent}
        </p>
      </div>

      <p style="font-size: 13px; color: #475569; line-height: 1.5;">
        If this was you, you can safely disregard this email.
      </p>
      <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px; margin-top: 16px;">
        <p style="margin: 0; font-size: 13px; color: #b91c1c; font-weight: 600;">
          ⚠️ If you did NOT initiate this sign-in, someone else may have accessed your account. Please log in immediately, change your password, and report this to club administration.
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: FROM_ADDRESS,
      to: email,
      subject: "🔔 Security Alert: New Login to Your Account - NEU Computer Club",
      html: clubHeaderAndFooter(content),
      attachments: [logoAttachment],
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending login alert email:", error);
    return { success: false, error };
  }
}

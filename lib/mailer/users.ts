import { transporter, logoAttachment, clubHeaderAndFooter, FROM_ADDRESS } from "./_config";

interface SendAccountCredentialsOptions {
  email: string;
  name: string;
  userId: string;
  password: string;
  role?: string;
  postTitle?: string;
  customSubject?: string;
  customHeading?: string;
}

interface RoleChangeEmailOptions {
  email: string;
  name: string;
  oldRole: string;
  newRole: string;
  postTitle?: string;
  postRemoved?: boolean;
}

interface StatusChangeEmailOptions {
  email: string;
  name: string;
  userId?: string;
  status: string;
  password?: string;
}

interface AccountDeletedEmailOptions {
  email: string;
  name: string;
}

// * Send login credentials to new user
export async function sendNewAccountCredentials({
  email,
  name,
  userId,
  password,
  role = "MEMBER",
  postTitle,
  customSubject,
  customHeading,
}: SendAccountCredentialsOptions) {
  const loginUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login`;

  const subject = customSubject || `Welcome! Your ${role} Account Credentials - NEU Computer Club`;
  const heading = customHeading || `Welcome to NEU Computer Club!`;

  const designationInfo = postTitle
    ? `You have been assigned as <strong>${postTitle}</strong> (${role}).`
    : `Your account has been activated with the role of <strong>${role}</strong>.`;

  const content = `
    <h2 style="color: #0f172a; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">${heading}</h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      ${designationInfo} Below are your system-generated login credentials to access the portal:
    </p>
    
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #288C83; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0 0 10px 0; font-size: 14px; color: #1e293b;">
        <strong>User ID:</strong> <code style="background: #e2e8f0; padding: 3px 8px; border-radius: 4px; font-weight: bold; color: #0f172a; font-family: monospace;">${userId}</code>
      </p>
      <p style="margin: 0; font-size: 14px; color: #1e293b;">
        <strong>Password:</strong> <code style="background: #e2e8f0; padding: 3px 8px; border-radius: 4px; font-weight: bold; color: #0f172a; font-family: monospace;">${password}</code>
      </p>
    </div>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${loginUrl}" target="_blank" rel="noopener noreferrer" style="background-color: #288C83; color: #ffffff; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">
        Log In
      </a>
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      ⚠️ For security reasons, please log in and change your password immediately after your first sign-in.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject,
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// * Send role update notification email
export async function sendRoleChangeNotification({
  email,
  name,
  oldRole,
  newRole,
  postTitle,
  postRemoved,
}: RoleChangeEmailOptions) {
  const roleLabel = (r: string) =>
    r === "MODERATOR" ? "Moderator" : r.charAt(0) + r.slice(1).toLowerCase();

  const postInfo = postTitle
    ? `<p style="margin:8px 0 0 0;font-size:14px;color:#1e293b;"><strong>Assigned Post:</strong> ${postTitle}</p>`
    : postRemoved
    ? `<p style="margin:8px 0 0 0;font-size:14px;color:#991b1b;">Your previous committee post has been removed as part of this change.</p>`
    : "";

  const content = `
    <h2 style="color: #0f172a; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Account Role Updated</h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      Your account role on the NEU Computer Club portal has been changed by an administrator.
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #288C83; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0 0 8px 0; font-size: 14px; color: #1e293b;">
        <strong>Previous Role:</strong> ${roleLabel(oldRole)}
      </p>
      <p style="margin: 0; font-size: 14px; color: #1e293b;">
        <strong>New Role:</strong> ${roleLabel(newRole)}
      </p>
      ${postInfo}
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      If you believe this change was made in error, please contact the current administration.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: "Notice: Your Account Role Has Been Updated - NEU Computer Club",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// * Send account status change notification
export async function sendStatusChangeNotification({
  email,
  name,
  userId,
  status,
  password,
}: StatusChangeEmailOptions) {
  const isDeactivated = status === "DEACTIVATED";
  const isClosed = status === "CLOSED";
  const isActive = status === "ACTIVE";

  let title = "Account Status Updated";
  let titleColor = "#0f172a";
  let bgColor = "#f8fafc";
  let borderColor = "#94a3b8";
  let textColor = "#334155";
  let statusMessage = "";

  if (isActive) {
    title = "Account Activated";
    titleColor = "#15803d";
    bgColor = "#f0fdf4";
    borderColor = "#22c55e";
    textColor = "#166534";
    statusMessage = "Your account has been <strong>ACTIVATED</strong> by an administrator. You can now log in using the credentials below:";
  } else if (isDeactivated) {
    title = "Account Deactivated";
    titleColor = "#b45309";
    bgColor = "#fffbe0";
    borderColor = "#f59e0b";
    textColor = "#92400e";
    statusMessage = "Your account has been temporarily <strong>DEACTIVATED</strong> by an administrator. You will not be able to log in until your account is re-activated.";
  } else if (isClosed) {
    title = "Account Closed";
    titleColor = "#b91c1c";
    bgColor = "#fef2f2";
    borderColor = "#ef4444";
    textColor = "#991b1b";
    statusMessage = "Your account has been permanently <strong>CLOSED</strong> by an administrator. Access to the club system for this account has been revoked.";
  }

  const credentialsBox = isActive && password ? `
    <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 16px; margin-top: 16px;">
      <h4 style="margin: 0 0 10px 0; color: #0f172a; font-size: 14px;">Your Login Credentials:</h4>
      <p style="margin: 4px 0; font-size: 14px; color: #334155;"><strong>User ID:</strong> ${userId}</p>
      <p style="margin: 4px 0; font-size: 14px; color: #334155;"><strong>Password:</strong> <code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${password}</code></p>
      <p style="margin-top: 10px; margin-bottom: 0; font-size: 12px; color: #e11d48;">
        * Please change your password after logging in for the first time.
      </p>
    </div>
  ` : "";

  const content = `
    <h2 style="color: ${titleColor}; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">
      ${title}
    </h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>

    <div style="background-color: ${bgColor}; border: 1px solid #e2e8f0; border-left: 4px solid ${borderColor}; border-radius: 8px; padding: 18px 20px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: ${textColor}; line-height: 1.6;">
        ${statusMessage}
      </p>
      ${credentialsBox}
    </div>

    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      If you have questions regarding this account status update, please contact the current executive committee.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: `Notice: Your Account Status is now ${status} - NEU Computer Club`,
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

// * Send permanent account deletion notification
export async function sendAccountDeletedNotification({ email, name }: AccountDeletedEmailOptions) {
  const content = `
    <h2 style="color: #b91c1c; margin: 0 0 20px 0; font-size: 20px; font-weight: 700; text-align: center; letter-spacing: -0.01em;">Account Removed</h2>
    <p style="font-size: 15px; color: #334155; margin: 0 0 12px 0;">Hello <strong>${name}</strong>,</p>
    <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px 0;">
      Your account on the NEU Computer Club portal has been permanently removed by an administrator.
      Any committee posts associated with your account have also been cleared.
    </p>
    <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; line-height: 1.5;">
      If you believe this was a mistake, please contact the current administration as soon as possible.
    </p>
  `;

  return await transporter.sendMail({
    from: FROM_ADDRESS,
    to: email,
    subject: "Notice: Your Account Has Been Removed - NEU Computer Club",
    html: clubHeaderAndFooter(content),
    attachments: [logoAttachment],
  });
}

import nodemailer from "nodemailer";
import path from "path";
import { env } from "../env";

/**
 * Shared Nodemailer Transporter
 */
export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST || "smtp.gmail.com",
  port: Number(env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

/**
 * Shared FROM address
 */
export const FROM_ADDRESS = `"Netrokona University Computer Club" <${process.env.EMAIL_USER || "computerclub@neu.ac.bd"}>`;

/**
 * University logo inline attachment (referenced via cid:universityLogo in HTML)
 */
export const logoAttachment = {
  filename: "Logo-NeU-jpg.jpg",
  path: path.join(process.cwd(), "public", "image", "Logo-NeU-jpg.jpg"),
  cid: "universityLogo",
};

/**
 * Common HTML wrapper with consistent club branding (header + footer)
 */
export const clubHeaderAndFooter = (content: string) => `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
    
    <!-- Header: Logo + single-line text -->
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-bottom: 2px solid #288C83; padding-bottom: 12px; margin-bottom: 20px; width: 100%;">
      <tr>
        <td style="width: 38px; vertical-align: middle; padding-right: 8px;">
          <img src="cid:universityLogo" alt="NEU Logo" width="34" style="display: block; width: 34px; height: auto;" />
        </td>
        <td style="vertical-align: middle;">
          <p style="margin: 0; font-size: 14px; font-weight: 700; color: #288C83; line-height: 1.4;">
            Computer Club, Dept. of CSE, Netrokona University
          </p>
        </td>
      </tr>
    </table>

    ${content}

    <!-- Footer -->
    <div style="margin-top: 28px; padding-top: 16px; border-top: 1px dashed #cbd5e1; text-align: center; font-size: 12px; color: #64748b;">
      <p style="margin: 0 0 4px 0; font-weight: bold; color: #0f172a;">Computer Club</p>
      <p style="margin: 0 0 4px 0;">Dept. of Computer Science &amp; Engineering</p>
      <p style="margin: 0 0 4px 0;">Netrokona University, Netrokona, Bangladesh</p>
      <p style="margin: 0 0 8px 0;">
        Official Contact: <a href="mailto:computerclub@neu.ac.bd" style="color: #288C83; text-decoration: none; font-weight: 600;">computerclub@neu.ac.bd</a>
      </p>

      <p style="margin: 0 0 10px 0;">
        <a href="https://www.facebook.com/profile.php?id=61578378787104" style="color: #288C83; text-decoration: none; margin: 0 6px;">Facebook</a> |
        <a href="https://www.linkedin.com/company/neu-computer-club" style="color: #288C83; text-decoration: none; margin: 0 6px;">Linkedin</a> |
        <a href="https://neucc-web-app.vercel.app/" style="color: #288C83; text-decoration: none; margin: 0 6px;">Website</a>
      </p>

      <p style="margin: 0 0 4px 0; font-size: 11px; color: #94a3b8;">
        You are receiving this email because you are a registered member of Computer Club, Dept. of CSE, NeU.
      </p>
      <p style="margin: 0; font-size: 11px; color: #94a3b8;">
        © ${new Date().getFullYear()} Computer Club, Dept. of CSE, NeU. All rights reserved.
      </p>
    </div>

  </div>
`;


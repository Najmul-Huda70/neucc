import nodemailer from "nodemailer";
import path from "path";
import { env } from "../env";

// * Shared nodemailer transporter instance
export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST || "smtp.gmail.com",
  port: Number(env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// * Sender address for outgoing emails
export const FROM_ADDRESS = `"Netrokona University Computer Club" <${process.env.EMAIL_USER || "computerclub@neu.ac.bd"}>`;

// * University logo inline email attachment
export const logoAttachment = {
  filename: "Logo-NeU-jpg.jpg",
  path: path.join(process.cwd(), "public", "image", "Logo-NeU-jpg.jpg"),
  cid: "universityLogo",
};

// * Common HTML wrapper with responsive layout
export const clubHeaderAndFooter = (content: string) => `
  <div style="background-color: #f4f6f8; padding: 40px 15px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    
    <!-- Inner White Card (Header + Content) -->
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
      
      <!-- Card Header -->
      <div style="padding: 20px 24px; border-bottom: 1px solid #e2e8f0;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
          <tr>
            <td style="width: 36px; vertical-align: middle; padding-right: 12px;">
              <img src="cid:universityLogo" alt="NEU Logo" width="34" style="display: block; width: 34px; height: auto;" />
            </td>
            <td style="vertical-align: middle;">
              <p style="margin: 0; font-size: 14px; font-weight: 700; color: #288C83; line-height: 1.4;">
                Computer Club, Dept. of CSE, Netrokona University
              </p>
            </td>
          </tr>
        </table>
      </div>

      <!-- Card Body Content -->
      <div style="padding: 28px 24px;">
        ${content}
      </div>

    </div>

    <!-- Footer (Outside Inner Card) -->
    <div style="max-width: 600px; margin: 24px auto 0 auto; text-align: center; color: #64748b; font-size: 13px;">
      
      <!-- Social Icons -->
      <div style="margin-bottom: 16px;">
        <a href="https://www.facebook.com/profile.php?id=61578378787104" target="_blank" rel="noopener noreferrer" style="display: inline-block; margin: 0 6px; text-decoration: none;">
          <img src="https://img.icons8.com/ios-filled/50/475569/facebook-new.png" alt="Facebook" width="24" height="24" style="display: block; border: 0;" />
        </a>
        <a href="https://www.linkedin.com/company/neu-computer-club" target="_blank" rel="noopener noreferrer" style="display: inline-block; margin: 0 6px; text-decoration: none;">
          <img src="https://img.icons8.com/ios-filled/50/475569/linkedin.png" alt="LinkedIn" width="24" height="24" style="display: block; border: 0;" />
        </a>
      </div>

      <!-- Contact & Info -->
      <p style="margin: 0 0 6px 0; font-size: 13px; color: #475569;">
        <strong>Website:</strong> <a href="https://neucc.vercel.app/" target="_blank" rel="noopener noreferrer" style="color: #288C83; text-decoration: none; font-weight: 600;">computer-club.neu.ac.bd</a>
      </p>
      <p style="margin: 0 0 6px 0; font-size: 13px; color: #475569;">
        <strong>Mail:</strong> <a href="mailto:computerclub@neu.ac.bd" style="color: #288C83; text-decoration: none;">computerclub@gmail.com</a>
      </p>
      <p style="margin: 0 0 16px 0; font-size: 13px; color: #64748b;">
        Netrokona University, Netrokona, Bangladesh
      </p>

      <div style="border-top: 1px solid #e2e8f0; margin: 16px auto; max-width: 480px;"></div>

      <!-- Legal & Disclaimer -->
      <p style="margin: 0 0 4px 0; font-size: 11px; color: #94a3b8; line-height: 1.4;">
        You are receiving this email because you are a registered member of Computer Club, Dept. of CSE, NeU.
      </p>

    </div>

  </div>
`;

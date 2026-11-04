/**
 * lib/mailer/index.ts
 * Barrel export — import all mailer functions from this single entry point.
 *
 * Usage:
 *   import { sendPasswordResetOtpEmail, sendMembershipOtpEmail, sendLoginAlertEmail } from "@/lib/mailer";
 */

// Auth emails (OTP, membership verification, pending approval, login alerts)
export {
  sendPasswordResetOtpEmail,
  sendMembershipOtpEmail,
  sendMembershipPendingEmail,
  sendLoginAlertEmail,
} from "./auth";

// User account lifecycle emails (credentials, role/status change, deletion)
export {
  sendNewAccountCredentials,
  sendRoleChangeNotification,
  sendStatusChangeNotification,
  sendAccountDeletedNotification,
} from "./users";

// Committee management emails (committee closed / transition notice)
export { sendCommitteeClosedNotification } from "./committee";

"use client";

export function validatePasswordRequirements(password: string) {
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  return {
    hasMinLength,
    hasUpperCase,
    hasLowerCase,
    hasNumber,
    hasSpecialChar,
    isValid:
      hasMinLength &&
      hasUpperCase &&
      hasLowerCase &&
      hasNumber &&
      hasSpecialChar,
  };
}

interface PasswordRequirementsProps {
  password: string;
}

export default function PasswordRequirements({
  password,
}: PasswordRequirementsProps) {
  const {
    hasMinLength,
    hasUpperCase,
    hasLowerCase,
    hasNumber,
    hasSpecialChar,
  } = validatePasswordRequirements(password);

  return (
    <div className="w-full max-w-[320px] space-y-1.5 text-xs sm:text-sm">
      <p
        className="font-semibold text-sm sm:text-base mb-2"
        style={{ color: "var(--text-primary)" }}
      >
        Password must contain:
      </p>
      <p className={hasMinLength ? "text-green-600 font-medium" : "text-gray-400"}>
        ✓ Minimum 8 digits/characters
      </p>
      <p className={hasUpperCase ? "text-green-600 font-medium" : "text-gray-400"}>
        ✓ At least one capital letter (A-Z)
      </p>
      <p className={hasLowerCase ? "text-green-600 font-medium" : "text-gray-400"}>
        ✓ At least one small letter (a-z)
      </p>
      <p className={hasNumber ? "text-green-600 font-medium" : "text-gray-400"}>
        ✓ At least one number (0-9)
      </p>
      <p className={hasSpecialChar ? "text-green-600 font-medium" : "text-gray-400"}>
        ✓ At least one special character (e.g. @, #, $, !)
      </p>
    </div>
  );
}


import { loginSchema } from "@/lib/validationSchema/loginForm";
import { describe, it, expect } from "vitest";
// develop by Najmul Huda
describe("Login Form Validation Schema", () => {
  describe("Valid Inputs", () => {
    it("should pass when valid userId and password are provided", () => {
      const input = {
        userId: "user123",
        password: "securePassword123",
        rememberMe: true,
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe("user123");
        expect(result.data.password).toBe("securePassword123");
        expect(result.data.rememberMe).toBe(true);
      }
    });

    it("should automatically trim leading and trailing spaces from userId", () => {
      const input = {
        userId: "   user123   ",
        password: "password123",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe("user123");
      }
    });

    it("should allow rememberMe to be omitted/undefined", () => {
      const input = {
        userId: "user123",
        password: "password123",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.rememberMe).toBeUndefined();
      }
    });

    it("should pass when newPassword and confirmPassword are empty strings (standard login with blank fields)", () => {
      const input = {
        userId: "user123",
        password: "password123",
        newPassword: "",
        confirmPassword: "",
      };

      const result = loginSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should pass when valid newPassword and confirmPassword are provided for first-time login", () => {
      const input = {
        userId: "user123",
        password: "oldPassword123",
        newPassword: "SecurePassword@123",
        confirmPassword: "SecurePassword@123",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.newPassword).toBe("SecurePassword@123");
        expect(result.data.confirmPassword).toBe("SecurePassword@123");
      }
    });
  });

  describe("Invalid Inputs", () => {
    it("should fail when userId is an empty string", () => {
      const input = {
        userId: "",
        password: "password123",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("User ID is required");
      }
    });

    it("should fail when userId contains only whitespace", () => {
      const input = {
        userId: "   ",
        password: "password123",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("User ID is required");
      }
    });

    it("should fail when password is missing or empty", () => {
      const input = {
        userId: "user123",
        password: "",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Password is required");
      }
    });

    it("should fail when newPassword does not meet complexity requirements", () => {
      const input = {
        userId: "user123",
        password: "password123",
        newPassword: "weak", // less than 8 chars, no uppercase, no special char
        confirmPassword: "weak",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
    });

    it("should fail when data types are invalid", () => {
      const input = {
        userId: 12345,
        password: "password123",
        rememberMe: "true",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
    });
  });

  // নতুন superRefine লজিকের টেস্টগুলো
  describe("First-Time Password Change Rules (superRefine)", () => {
    it("should fail when newPassword is provided but confirmPassword is empty", () => {
      const input = {
        userId: "user123",
        password: "oldPassword123",
        newPassword: "NewStrongPassword123@",
        confirmPassword: "",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        const confirmError = result.error.issues.find((issue) =>
          issue.path.includes("confirmPassword")
        );
        expect(confirmError?.message).toBe("Please confirm your new password.");
      }
    });

    it("should fail when newPassword and confirmPassword do not match", () => {
      const input = {
        userId: "user123",
        password: "oldPassword123",
        newPassword: "NewStrongPassword123@",
        confirmPassword: "DifferentPassword123@",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        const matchError = result.error.issues.find((issue) =>
          issue.path.includes("confirmPassword")
        );
        expect(matchError?.message).toBe("New passwords do not match.");
      }
    });

    it("should fail when newPassword is identical to current password", () => {
      const input = {
        userId: "user123",
        password: "SamePassword123@",
        newPassword: "SamePassword123@",
        confirmPassword: "SamePassword123@",
      };

      const result = loginSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        const samePassError = result.error.issues.find((issue) =>
          issue.path.includes("newPassword")
        );
        expect(samePassError?.message).toBe(
          "New password cannot be the same as your current password."
        );
      }
    });
  });
});
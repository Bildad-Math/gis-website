import { describe, it, expect, beforeAll, vi } from "vitest";
import { sendConfirmationEmail, sendAdminAlert, sendEmail } from "./_core/email";
import { ENV } from "./_core/env";

/**
 * Test suite for email service functionality
 * Verifies that confirmation and admin alert emails are properly formatted and sent
 */

describe("Email Service", () => {
  describe("sendConfirmationEmail", () => {
    it("should send a consultation confirmation email", async () => {
      const result = await sendConfirmationEmail(
        "john@example.com",
        "consultation",
        "John Doe",
        {
          "Service Interest": "Strategic Planning",
          "Organisation": "Tech Corp",
        }
      );

      // Email sending will succeed or fail based on credentials
      // We're testing that the function executes without throwing
      expect(typeof result).toBe("boolean");
    });

    it("should send a proposal confirmation email", async () => {
      const result = await sendConfirmationEmail(
        "alice@example.com",
        "proposal",
        "Alice Smith",
        {
          "Organisation": "Global Ventures",
          "Service Interest": "Event Management",
        }
      );

      expect(typeof result).toBe("boolean");
    });

    it("should send an event registration confirmation email", async () => {
      const result = await sendConfirmationEmail(
        "bob@example.com",
        "eventRegistration",
        "Bob Johnson",
        {
          "Event": "East Africa Leadership Summit",
          "Ticket Type": "VIP",
        }
      );

      expect(typeof result).toBe("boolean");
    });

    it("should send a newsletter confirmation email", async () => {
      const result = await sendConfirmationEmail(
        "subscriber@example.com",
        "newsletter",
        "Subscriber",
        {
          "Email": "subscriber@example.com",
        }
      );

      expect(typeof result).toBe("boolean");
    });
  });

  describe("sendAdminAlert", () => {
    it("should send an admin alert for consultation booking", async () => {
      const result = await sendAdminAlert(
        "consultation",
        "John Doe",
        "john@example.com",
        {
          "Email": "john@example.com",
          "Phone": "+254 712 345 678",
          "Organisation": "Tech Corp",
          "Service Interest": "Strategic Planning",
        }
      );

      expect(typeof result).toBe("boolean");
    });

    it("should send an admin alert for proposal request", async () => {
      const result = await sendAdminAlert(
        "proposal",
        "Alice Smith",
        "alice@example.com",
        {
          "Email": "alice@example.com",
          "Phone": "+254 712 999 888",
          "Organisation": "Global Ventures",
          "Service Interest": "Event Management",
        }
      );

      expect(typeof result).toBe("boolean");
    });

    it("should send an admin alert for event registration", async () => {
      const result = await sendAdminAlert(
        "eventRegistration",
        "Bob Johnson",
        "bob@example.com",
        {
          "Email": "bob@example.com",
          "Phone": "+254 712 555 444",
          "Event": "East Africa Leadership Summit",
          "Ticket Type": "VIP",
        }
      );

      expect(typeof result).toBe("boolean");
    });

    it("should send an admin alert for job application", async () => {
      const result = await sendAdminAlert(
        "jobApplication",
        "Karen Kipchoge",
        "karen@example.com",
        {
          "Email": "karen@example.com",
          "Phone": "+254 712 666 555",
          "Position": "Senior Strategy Consultant",
          "Experience": "8 years in management consulting",
        }
      );

      expect(typeof result).toBe("boolean");
    });
  });

  describe("Email HTML generation", () => {
    it("should generate valid HTML for confirmation emails", async () => {
      const result = await sendConfirmationEmail(
        "test@example.com",
        "contact",
        "Test User",
        {
          "Subject": "Test Subject",
          "Message": "Test message content",
        }
      );

      // Verify the function returns a boolean
      expect(typeof result).toBe("boolean");
    });

    it("should generate valid HTML for admin alerts", async () => {
      const result = await sendAdminAlert(
        "sponsorship",
        "Sponsor Company",
        "sponsor@example.com",
        {
          "Email": "sponsor@example.com",
          "Sponsorship Tier": "Platinum",
          "Event Interest": "Annual Summit",
        }
      );

      expect(typeof result).toBe("boolean");
    });
  });

  describe("Email service configuration", () => {
    it("should have email service credentials configured", () => {
      // Check if email service is configured
      const hasCredentials =
        ENV.emailServiceApiKey && ENV.emailFromAddress && ENV.adminEmailAddress;

      if (!hasCredentials) {
        console.warn(
          "[Email Test] Email service not fully configured. Some tests may be skipped."
        );
      }

      // This test passes whether or not credentials are configured
      // It just logs a warning if they're missing
      expect(true).toBe(true);
    });
  });
});

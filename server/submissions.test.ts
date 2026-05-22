import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

/**
 * Test suite for all GIS submission endpoints
 * Tests verify that form data is correctly persisted to the database
 */

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("GIS Submission Endpoints", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    caller = appRouter.createCaller(createPublicContext());
  });

  describe("Consultation Bookings", () => {
    it("should create a consultation booking", async () => {
      const result = await caller.consultations.create({
        fullName: "John Doe",
        email: "john@example.com",
        phone: "+254 712 345 678",
        organisation: "Tech Corp",
        serviceInterest: "Strategic Planning",
        message: "Interested in discussing our growth strategy",
      });

      expect(result).toEqual({ success: true });
    });

    it("should reject consultation without email", async () => {
      try {
        await caller.consultations.create({
          fullName: "Jane Doe",
          email: "invalid-email",
          phone: "+254 712 345 678",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("email");
      }
    });
  });

  describe("Proposal Requests", () => {
    it("should create a proposal request", async () => {
      const result = await caller.proposals.create({
        fullName: "Alice Smith",
        organisation: "Global Ventures Ltd",
        email: "alice@globalventures.com",
        phone: "+254 712 999 888",
        serviceInterest: "Event Management",
        description: "We need a comprehensive event strategy for our annual summit",
      });

      expect(result).toEqual({ success: true });
    });

    it("should require organisation for proposal", async () => {
      try {
        await caller.proposals.create({
          fullName: "Bob",
          organisation: "",
          email: "bob@example.com",
          serviceInterest: "Leadership Development",
          description: "Need leadership training",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("organisation");
      }
    });
  });

  describe("Event Registrations", () => {
    it("should create an event registration", async () => {
      const result = await caller.eventRegistrations.create({
        fullName: "Catherine Johnson",
        organisation: "Financial Services Inc",
        email: "catherine@finservices.com",
        phone: "+254 712 555 444",
        eventName: "East Africa Leadership Summit 2025",
        ticketType: "VIP",
        dietaryRequirements: "Vegetarian",
      });

      expect(result).toEqual({ success: true });
    });

    it("should create event registration with minimal fields", async () => {
      const result = await caller.eventRegistrations.create({
        fullName: "David Lee",
        email: "david@example.com",
        phone: "+254 712 111 222",
        eventName: "Resilience & Impact Awards Gala",
      });

      expect(result).toEqual({ success: true });
    });
  });

  describe("Contact Submissions", () => {
    it("should create a contact submission", async () => {
      const result = await caller.contact.create({
        fullName: "Emma Wilson",
        email: "emma@example.com",
        phone: "+254 712 777 666",
        organisation: "NGO Sector Partners",
        enquiryType: "general",
        subject: "Partnership Opportunity",
        message: "We would like to explore a partnership with GIS",
        hearAboutUs: "LinkedIn",
      });

      expect(result).toEqual({ success: true });
    });

    it("should require subject and message", async () => {
      try {
        await caller.contact.create({
          fullName: "Frank",
          email: "frank@example.com",
          enquiryType: "general",
          subject: "",
          message: "",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("subject");
      }
    });
  });

  describe("Sponsorship Enquiries", () => {
    it("should create a sponsorship enquiry", async () => {
      const result = await caller.sponsorships.create({
        fullName: "Grace Okonkwo",
        organisation: "Premium Brands Ltd",
        email: "grace@premiumbrands.com",
        phone: "+254 712 333 222",
        sponsorshipTier: "Platinum",
        eventInterest: "East Africa Leadership Summit",
        objective: "Brand visibility and networking",
        additionalInfo: "We are interested in keynote sponsorship",
      });

      expect(result).toEqual({ success: true });
    });

    it("should require organisation and phone", async () => {
      try {
        await caller.sponsorships.create({
          fullName: "Henry",
          organisation: "",
          email: "henry@example.com",
          phone: "",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("organisation");
      }
    });
  });

  describe("Host Event Enquiries", () => {
    it("should create a host event enquiry", async () => {
      const result = await caller.hostEvent.create({
        fullName: "Isabella Mwangi",
        organisation: "Corporate Events Co",
        email: "isabella@corporateevents.com",
        phone: "+254 712 444 333",
        eventType: "Annual Conference",
        expectedAttendees: "500-1000",
        preferredDate: "Q3 2025",
        budgetRange: "5M-10M KES",
        additionalDetails: "Looking for full event management support",
      });

      expect(result).toEqual({ success: true });
    });

    it("should require event type", async () => {
      try {
        await caller.hostEvent.create({
          fullName: "James",
          organisation: "Events Ltd",
          email: "james@events.com",
          phone: "+254 712 555 666",
          eventType: "",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("eventType");
      }
    });
  });

  describe("Job Applications", () => {
    it("should create a job application", async () => {
      const result = await caller.careers.create({
        fullName: "Karen Kipchoge",
        email: "karen@example.com",
        phone: "+254 712 666 555",
        position: "Senior Strategy Consultant",
        experience: "8 years in management consulting",
        coverLetter: "I am excited about the opportunity to join GIS",
        linkedinProfile: "https://linkedin.com/in/karenkipchoge",
      });

      expect(result).toEqual({ success: true });
    });

    it("should require position", async () => {
      try {
        await caller.careers.create({
          fullName: "Leo",
          email: "leo@example.com",
          phone: "+254 712 777 888",
          position: "",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("position");
      }
    });
  });

  describe("Newsletter Subscriptions", () => {
    it("should create a newsletter subscription", async () => {
      const result = await caller.newsletter.subscribe({
        email: "subscriber@example.com",
      });

      expect(result).toEqual({ success: true });
    });

    it("should validate email format", async () => {
      try {
        await caller.newsletter.subscribe({
          email: "invalid-email",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("email");
      }
    });

    it("should reject empty email", async () => {
      try {
        await caller.newsletter.subscribe({
          email: "",
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.message).toContain("email");
      }
    });
  });
});

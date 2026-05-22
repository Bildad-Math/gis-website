import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "sub_admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Admin Access Control ──────────────────────────────────────────────────────
export const adminMasterCredentials = mysqlTable("admin_master_credentials", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  recoveryKeyHash: text("recovery_key_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AdminMasterCredential = typeof adminMasterCredentials.$inferSelect;
export type InsertAdminMasterCredential = typeof adminMasterCredentials.$inferInsert;

export const subAdminAccounts = mysqlTable("sub_admin_accounts", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  status: mysqlEnum("status", ["active", "disabled"]).default("active").notNull(),
  createdBy: varchar("created_by", { length: 320 }).notNull(),
  lastSignedIn: timestamp("last_signed_in"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SubAdminAccount = typeof subAdminAccounts.$inferSelect;
export type InsertSubAdminAccount = typeof subAdminAccounts.$inferInsert;

export const adminActivityLogs = mysqlTable("admin_activity_logs", {
  id: int("id").autoincrement().primaryKey(),
  actorEmail: varchar("actor_email", { length: 320 }).notNull(),
  actorRole: mysqlEnum("actor_role", ["admin", "sub_admin"]).notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AdminActivityLog = typeof adminActivityLogs.$inferSelect;
export type InsertAdminActivityLog = typeof adminActivityLogs.$inferInsert;

// ─── Consultation Bookings ────────────────────────────────────────────────────
export const consultationBookings = mysqlTable("consultation_bookings", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  organisation: varchar("organisation", { length: 255 }),
  serviceInterest: varchar("service_interest", { length: 255 }),
  preferredDate: varchar("preferred_date", { length: 255 }),
  message: text("message"),
  status: mysqlEnum("status", ["new", "contacted", "scheduled", "completed", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ConsultationBooking = typeof consultationBookings.$inferSelect;
export type InsertConsultationBooking = typeof consultationBookings.$inferInsert;

// ─── Proposal Requests ────────────────────────────────────────────────────────
export const proposalRequests = mysqlTable("proposal_requests", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  organisation: varchar("organisation", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  serviceInterest: varchar("service_interest", { length: 255 }).notNull(),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["new", "reviewed", "proposal_sent", "completed", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProposalRequest = typeof proposalRequests.$inferSelect;
export type InsertProposalRequest = typeof proposalRequests.$inferInsert;

// ─── Event Registrations ──────────────────────────────────────────────────────
export const eventRegistrations = mysqlTable("event_registrations", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  organisation: varchar("organisation", { length: 255 }),
  eventName: varchar("event_name", { length: 255 }).notNull(),
  ticketType: varchar("ticket_type", { length: 255 }),
  dietaryRequirements: varchar("dietary_requirements", { length: 255 }),
  specialRequests: text("special_requests"),
  status: mysqlEnum("status", ["registered", "confirmed", "attended", "cancelled", "archived"]).default("registered"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type InsertEventRegistration = typeof eventRegistrations.$inferInsert;

// ─── Contact Form Submissions ─────────────────────────────────────────────────
export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  organisation: varchar("organisation", { length: 255 }),
  enquiryType: varchar("enquiry_type", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message").notNull(),
  hearAboutUs: varchar("hear_about_us", { length: 255 }),
  status: mysqlEnum("status", ["new", "read", "replied", "resolved", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

// ─── Sponsorship Enquiries ────────────────────────────────────────────────────
export const sponsorshipEnquiries = mysqlTable("sponsorship_enquiries", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  organisation: varchar("organisation", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  sponsorshipTier: varchar("sponsorship_tier", { length: 255 }),
  eventInterest: varchar("event_interest", { length: 255 }),
  objective: varchar("objective", { length: 255 }),
  additionalInfo: text("additional_info"),
  status: mysqlEnum("status", ["new", "contacted", "proposal_sent", "confirmed", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SponsorshipEnquiry = typeof sponsorshipEnquiries.$inferSelect;
export type InsertSponsorshipEnquiry = typeof sponsorshipEnquiries.$inferInsert;

// ─── Host Your Event Enquiries ────────────────────────────────────────────────
export const hostEventEnquiries = mysqlTable("host_event_enquiries", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  organisation: varchar("organisation", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  eventType: varchar("event_type", { length: 255 }).notNull(),
  expectedAttendees: varchar("expected_attendees", { length: 255 }),
  preferredDate: varchar("preferred_date", { length: 255 }),
  budgetRange: varchar("budget_range", { length: 255 }),
  additionalDetails: text("additional_details"),
  status: mysqlEnum("status", ["new", "contacted", "proposal_sent", "confirmed", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type HostEventEnquiry = typeof hostEventEnquiries.$inferSelect;
export type InsertHostEventEnquiry = typeof hostEventEnquiries.$inferInsert;

// ─── Job Applications ─────────────────────────────────────────────────────────
export const jobApplications = mysqlTable("job_applications", {
  id: int("id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  position: varchar("position", { length: 255 }).notNull(),
  experience: text("experience"),
  coverLetter: text("cover_letter"),
  cvUrl: varchar("cv_url", { length: 500 }),
  linkedinProfile: varchar("linkedin_profile", { length: 500 }),
  status: mysqlEnum("status", ["new", "reviewed", "shortlisted", "interviewed", "rejected", "archived"]).default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type JobApplication = typeof jobApplications.$inferSelect;
export type InsertJobApplication = typeof jobApplications.$inferInsert;

// ─── Newsletter Subscriptions ─────────────────────────────────────────────────
export const newsletterSubscriptions = mysqlTable("newsletter_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  status: mysqlEnum("status", ["active", "unsubscribed", "bounced"]).default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type InsertNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;

// ─── Website Content (CMS) ─────────────────────────────────────────────────────
export const websiteContent = mysqlTable("website_content", {
  id: varchar("id", { length: 64 }).primaryKey(),
  type: mysqlEnum("type", ["update", "campaign", "event"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  category: varchar("category", { length: 120 }).notNull(),
  imageUrl: text("image_url"),
  published: boolean("published").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  eventDate: varchar("event_date", { length: 120 }),
  eventTime: varchar("event_time", { length: 120 }),
  location: varchar("location", { length: 255 }),
  venue: varchar("venue", { length: 255 }),
  slug: varchar("slug", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  publishedAt: timestamp("published_at"),
});

export type WebsiteContent = typeof websiteContent.$inferSelect;
export type InsertWebsiteContent = typeof websiteContent.$inferInsert;

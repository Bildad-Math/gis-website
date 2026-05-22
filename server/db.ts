import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import {
  InsertUser, users,
  consultationBookings, InsertConsultationBooking,
  proposalRequests, InsertProposalRequest,
  eventRegistrations, InsertEventRegistration,
  contactSubmissions, InsertContactSubmission,
  sponsorshipEnquiries, InsertSponsorshipEnquiry,
  hostEventEnquiries, InsertHostEventEnquiry,
  jobApplications, InsertJobApplication,
  newsletterSubscriptions, InsertNewsletterSubscription,
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { sendConfirmationEmail, sendAdminAlert } from './_core/email';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localDataDir = path.join(__dirname, "data");
const proposalFallbackFile = path.join(localDataDir, "proposal-requests.json");
const requireDatabasePersistence =
  (ENV.isProduction && process.env.REQUIRE_DATABASE_PERSISTENCE !== "false") ||
  process.env.REQUIRE_DATABASE_PERSISTENCE === "true";

function buildReceiptNumber(code: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const ymd = `${year}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const serial = Math.floor(10000 + Math.random() * 90000);
  return `GIS-${code}-${ymd}-${serial}-YR${String(year).slice(-2)}`;
}

type ProposalFallbackRecord = {
  id: number;
  fullName: string;
  organisation: string;
  email: string;
  phone: string | null;
  serviceInterest: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

async function readProposalFallback(): Promise<ProposalFallbackRecord[]> {
  await mkdir(localDataDir, { recursive: true });
  try {
    const raw = await readFile(proposalFallbackFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeProposalFallback(records: ProposalFallbackRecord[]) {
  await mkdir(localDataDir, { recursive: true });
  await writeFile(proposalFallbackFile, JSON.stringify(records, null, 2), "utf8");
}

function ensurePersistenceAvailable(
  db: Awaited<ReturnType<typeof getDb>>,
  action: string
) {
  if (db) return;
  if (requireDatabasePersistence) {
    throw new Error(`[Database] ${action} failed because database is unavailable.`);
  }
}

type Database = ReturnType<typeof drizzle<Record<string, unknown>, mysql.Pool>>;

let _db: Database | null = null;
let dbConnectionAttempted = false;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL && !dbConnectionAttempted) {
    dbConnectionAttempted = true;
    let pool: mysql.Pool | null = null;
    try {
      pool = mysql.createPool(process.env.DATABASE_URL);
      await pool.query("SELECT 1");
      _db = drizzle(pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      await pool?.end().catch(() => undefined);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── Consultation Bookings ────────────────────────────────────────────────────
export async function createConsultationBooking(data: InsertConsultationBooking) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Consultation booking persistence");
  const submittedAt = new Date().toLocaleString();
  const consultationReceiptNumber = buildReceiptNumber("CON");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Consultation booking received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(consultationBookings).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "consultation",
    data.fullName,
    {
      "Receipt Number": consultationReceiptNumber,
      "Submission Date": submittedAt,
      "Service Interest": data.serviceInterest || "Not specified",
      "Organisation": data.organisation || "Not provided",
      "Preferred Date": data.preferredDate || "To be discussed",
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "consultation",
    data.fullName,
    data.email,
    {
      "Receipt Number": consultationReceiptNumber,
      "Email": data.email,
      "Phone": data.phone || "Not provided",
      "Organisation": data.organisation || "Not provided",
      "Service Interest": data.serviceInterest || "Not specified",
      "Message": data.message || "None",
    }
  );
  
  return result;
}

export async function getConsultationBookings(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(consultationBookings).orderBy(desc(consultationBookings.createdAt)).limit(limit).offset(offset);
}

//// ─── Proposal Requests ────────────────────────────────────────────────────
export async function createProposalRequest(data: InsertProposalRequest) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Proposal request persistence");
  const submittedAt = new Date().toLocaleString();
  const proposalReceiptNumber = buildReceiptNumber("PRO");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Proposal request received but database is unavailable. Persisting to local fallback store.");
    const now = new Date().toISOString();
    const fallback = await readProposalFallback();
    fallback.unshift({
      id: Date.now(),
      fullName: data.fullName,
      organisation: data.organisation,
      email: data.email,
      phone: data.phone ?? null,
      serviceInterest: data.serviceInterest,
      description: data.description,
      status: "new",
      createdAt: now,
      updatedAt: now,
    });
    await writeProposalFallback(fallback);
  } else {
    result = await db.insert(proposalRequests).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "proposal",
    data.fullName,
    {
      "Receipt Number": proposalReceiptNumber,
      "Submission Date": submittedAt,
      "Organisation": data.organisation,
      "Service Interest": data.serviceInterest,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "proposal",
    data.fullName,
    data.email,
    {
      "Receipt Number": proposalReceiptNumber,
      "Email": data.email,
      "Phone": data.phone || "Not provided",
      "Organisation": data.organisation,
      "Service Interest": data.serviceInterest,
      "Description": data.description.substring(0, 100) + (data.description.length > 100 ? "..." : ""),
    }
  );
  
  return result;
}

export async function getProposalRequests(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) {
    const fallback = await readProposalFallback();
    return fallback.slice(offset, offset + limit);
  }
  return await db.select().from(proposalRequests).orderBy(desc(proposalRequests.createdAt)).limit(limit).offset(offset);
}

export async function deleteProposalRequest(id: number) {
  const db = await getDb();
  if (!db) {
    const fallback = await readProposalFallback();
    const next = fallback.filter((record) => record.id !== id);
    await writeProposalFallback(next);
    return;
  }

  await db.delete(proposalRequests).where(eq(proposalRequests.id, id));
}

// ─── Event Registrations ──────────────────────────────────────────────────
export async function createEventRegistration(data: InsertEventRegistration) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Event registration persistence");
  const submittedAt = new Date().toLocaleString();
  const eventReceiptNumber = buildReceiptNumber("EVT");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Event registration received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(eventRegistrations).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "eventRegistration",
    data.fullName,
    {
      "Receipt Number": eventReceiptNumber,
      "Submission Date": submittedAt,
      "Event": data.eventName,
      "Ticket Type": data.ticketType || "Standard",
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "eventRegistration",
    data.fullName,
    data.email,
    {
      "Receipt Number": eventReceiptNumber,
      "Email": data.email,
      "Phone": data.phone,
      "Organisation": data.organisation || "Not provided",
      "Event": data.eventName,
      "Ticket Type": data.ticketType || "Standard",
      "Dietary Requirements": data.dietaryRequirements || "None",
    }
  );
  
  return result;
}

export async function getEventRegistrations(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(eventRegistrations).orderBy(desc(eventRegistrations.createdAt)).limit(limit).offset(offset);
}

// ─── Contact Submissions ──────────────────────────────────────────────────
export async function createContactSubmission(data: InsertContactSubmission) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Contact submission persistence");
  const submittedAt = new Date().toLocaleString();
  const contactReceiptNumber = buildReceiptNumber("CNT");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Contact submission received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(contactSubmissions).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "contact",
    data.fullName,
    {
      "Receipt Number": contactReceiptNumber,
      "Submission Date": submittedAt,
      "Enquiry Type": data.enquiryType,
      "Subject": data.subject,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "contact",
    data.fullName,
    data.email,
    {
      "Receipt Number": contactReceiptNumber,
      "Email": data.email,
      "Phone": data.phone || "Not provided",
      "Organisation": data.organisation || "Not provided",
      "Enquiry Type": data.enquiryType,
      "Subject": data.subject,
      "Message": data.message.substring(0, 100) + (data.message.length > 100 ? "..." : ""),
    }
  );
  
  return result;
}

export async function getContactSubmissions(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt)).limit(limit).offset(offset);
}

// ─── Sponsorship Enquiries ────────────────────────────────────────────────────
export async function createSponsorshipEnquiry(data: InsertSponsorshipEnquiry) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Sponsorship enquiry persistence");
  const submittedAt = new Date().toLocaleString();
  const sponsorshipReceiptNumber = buildReceiptNumber("SPN");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Sponsorship enquiry received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(sponsorshipEnquiries).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "sponsorship",
    data.fullName,
    {
      "Receipt Number": sponsorshipReceiptNumber,
      "Submission Date": submittedAt,
      "Sponsorship Tier": data.sponsorshipTier || "Not specified",
      "Organisation": data.organisation,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "sponsorship",
    data.fullName,
    data.email,
    {
      "Receipt Number": sponsorshipReceiptNumber,
      "Email": data.email,
      "Phone": data.phone,
      "Organisation": data.organisation,
      "Sponsorship Tier": data.sponsorshipTier || "Not specified",
      "Event Interest": data.eventInterest || "Not specified",
      "Objective": data.objective || "Not provided",
    }
  );
  
  return result;
}

export async function getSponsorshipEnquiries(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(sponsorshipEnquiries).orderBy(desc(sponsorshipEnquiries.createdAt)).limit(limit).offset(offset);
}

/// ─── Host Event Enquiries ─────────────────────────────────────────────────
export async function createHostEventEnquiry(data: InsertHostEventEnquiry) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Host event enquiry persistence");
  const submittedAt = new Date().toLocaleString();
  const hostEventReceiptNumber = buildReceiptNumber("HST");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Host event enquiry received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(hostEventEnquiries).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "hostEvent",
    data.fullName,
    {
      "Receipt Number": hostEventReceiptNumber,
      "Submission Date": submittedAt,
      "Event Type": data.eventType,
      "Organisation": data.organisation,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "hostEvent",
    data.fullName,
    data.email,
    {
      "Receipt Number": hostEventReceiptNumber,
      "Email": data.email,
      "Phone": data.phone,
      "Organisation": data.organisation,
      "Event Type": data.eventType,
      "Expected Attendees": data.expectedAttendees || "Not specified",
      "Preferred Date": data.preferredDate || "Not specified",
      "Budget Range": data.budgetRange || "Not specified",
    }
  );
  
  return result;
}

export async function getHostEventEnquiries(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(hostEventEnquiries).orderBy(desc(hostEventEnquiries.createdAt)).limit(limit).offset(offset);
}

// ─── Job Applications ─────────────────────────────────────────────────
export async function createJobApplication(data: InsertJobApplication) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Job application persistence");
  const submittedAt = new Date().toLocaleString();
  const jobReceiptNumber = buildReceiptNumber("JOB");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Job application received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(jobApplications).values(data);
  }
  
  // Send confirmation email to user
  await sendConfirmationEmail(
    data.email,
    "jobApplication",
    data.fullName,
    {
      "Receipt Number": jobReceiptNumber,
      "Submission Date": submittedAt,
      "Position": data.position,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "jobApplication",
    data.fullName,
    data.email,
    {
      "Receipt Number": jobReceiptNumber,
      "Email": data.email,
      "Phone": data.phone,
      "Position": data.position,
      "Experience": data.experience || "Not provided",
      "LinkedIn": data.linkedinProfile || "Not provided",
    }
  );
  
  return result;
}

export async function getJobApplications(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(jobApplications).orderBy(desc(jobApplications.createdAt)).limit(limit).offset(offset);
}

//// ─── Newsletter Subscriptions ──────────────────────────────────────────────
export async function createNewsletterSubscription(email: string) {
  const db = await getDb();
  ensurePersistenceAvailable(db, "Newsletter subscription persistence");
  const submittedAt = new Date().toLocaleString();
  const newsletterReceiptNumber = buildReceiptNumber("NWS");
  let result: unknown = { inserted: false };
  if (!db) {
    console.warn("[Database] Newsletter subscription received but database is unavailable. Skipping persistence.");
  } else {
    result = await db.insert(newsletterSubscriptions).values({ email }).onDuplicateKeyUpdate({
      set: { status: "active", updatedAt: new Date() },
    });
  }
  
  // Send confirmation email to subscriber
  await sendConfirmationEmail(
    email,
    "newsletter",
    "Subscriber",
    {
      "Receipt Number": newsletterReceiptNumber,
      "Submission Date": submittedAt,
      "Email": email,
      "Request Status": "Received",
    }
  );
  
  // Send admin alert
  await sendAdminAlert(
    "newsletter",
    "Newsletter Subscriber",
    email,
    {
      "Receipt Number": newsletterReceiptNumber,
      "Email": email,
      "Subscription Date": submittedAt,
    }
  );
  
  return result;
}

export async function getNewsletterSubscriptions(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(newsletterSubscriptions).orderBy(desc(newsletterSubscriptions.createdAt)).limit(limit).offset(offset);
}

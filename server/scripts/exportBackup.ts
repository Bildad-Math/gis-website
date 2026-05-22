import "dotenv/config";
import { copyFile, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import {
  consultationBookings,
  contactSubmissions,
  eventRegistrations,
  hostEventEnquiries,
  jobApplications,
  newsletterSubscriptions,
  proposalRequests,
  sponsorshipEnquiries,
  users,
  websiteContent,
} from "../../drizzle/schema";
import { getDb } from "../db";

async function copyToOffsiteIfConfigured(sourceFilePath: string): Promise<string | null> {
  const offsiteDir = process.env.BACKUP_OFFSITE_DIR?.trim();
  if (!offsiteDir) return null;

  await mkdir(offsiteDir, { recursive: true });
  const offsiteFilePath = path.join(offsiteDir, path.basename(sourceFilePath));
  await copyFile(sourceFilePath, offsiteFilePath);
  return offsiteFilePath;
}

async function uploadToS3IfConfigured(sourceFilePath: string): Promise<string | null> {
  const bucket = process.env.BACKUP_S3_BUCKET?.trim();
  if (!bucket) return null;

  const region = process.env.BACKUP_S3_REGION?.trim() || process.env.AWS_REGION || "us-east-1";
  const prefix = (process.env.BACKUP_S3_PREFIX?.trim() || "gis-backups").replace(/^\/+|\/+$/g, "");
  const key = `${prefix}/${path.basename(sourceFilePath)}`;

  const client = new S3Client({ region });
  const body = JSON.stringify({
    backupFile: path.basename(sourceFilePath),
    generatedAt: new Date().toISOString(),
  });

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: `${key}.meta.json`,
      Body: body,
      ContentType: "application/json",
    })
  );

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: await readFile(sourceFilePath),
      ContentType: "application/json",
    })
  );

  return `s3://${bucket}/${key}`;
}

export async function exportBackupSnapshot() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available. Set DATABASE_URL before running backups.");
  }

  const [
    usersRows,
    consultationsRows,
    proposalsRows,
    eventRows,
    contactRows,
    sponsorshipRows,
    hostEventRows,
    careersRows,
    newsletterRows,
    contentRows,
  ] = await Promise.all([
    db.select().from(users),
    db.select().from(consultationBookings),
    db.select().from(proposalRequests),
    db.select().from(eventRegistrations),
    db.select().from(contactSubmissions),
    db.select().from(sponsorshipEnquiries),
    db.select().from(hostEventEnquiries),
    db.select().from(jobApplications),
    db.select().from(newsletterSubscriptions),
    db.select().from(websiteContent),
  ]);

  const backup = {
    createdAt: new Date().toISOString(),
    tables: {
      users: usersRows,
      consultation_bookings: consultationsRows,
      proposal_requests: proposalsRows,
      event_registrations: eventRows,
      contact_submissions: contactRows,
      sponsorship_enquiries: sponsorshipRows,
      host_event_enquiries: hostEventRows,
      job_applications: careersRows,
      newsletter_subscriptions: newsletterRows,
      website_content: contentRows,
    },
  };

  const backupDir = path.resolve(process.cwd(), "server", "data", "backups");
  await mkdir(backupDir, { recursive: true });
  const filePath = path.join(
    backupDir,
    `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
  );
  await writeFile(filePath, JSON.stringify(backup, null, 2), "utf8");
  const destinations = [filePath];

  const offsitePath = await copyToOffsiteIfConfigured(filePath);
  if (offsitePath) {
    destinations.push(offsitePath);
  }

  const s3Path = await uploadToS3IfConfigured(filePath);
  if (s3Path) {
    destinations.push(s3Path);
  }

  console.log(`Backup exported successfully:\n- ${destinations.join("\n- ")}`);
  return destinations;
}

const isDirectRun =
  process.argv[1] &&
  path.basename(process.argv[1]).startsWith("exportBackup") &&
  pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  exportBackupSnapshot()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error("Backup export failed:", error);
      process.exit(1);
    });
}

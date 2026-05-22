import { and, desc, eq } from "drizzle-orm";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  adminActivityLogs,
  adminMasterCredentials,
  subAdminAccounts,
  users,
} from "../../drizzle/schema";
import { getDb, upsertUser } from "../db";
import { ENV } from "./env";

const MAX_SUB_ADMINS = 7;
const HASH_KEY_LENGTH = 64;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fallbackDir = path.join(__dirname, "..", "data", "admin-access");
const fallbackMasterFile = path.join(fallbackDir, "master-credentials.json");
const fallbackSubAdminsFile = path.join(fallbackDir, "sub-admins.json");
const fallbackActivityFile = path.join(fallbackDir, "activity-logs.json");

type AdminRole = "admin" | "sub_admin";

type LoginResult = {
  openId: string;
  name: string;
  email: string;
};

type MasterCredentialRecord = {
  id: number;
  email: string;
  passwordHash: string;
  recoveryKeyHash: string;
};

type FallbackSubAdminRecord = {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  status: "active" | "disabled";
  createdBy: string;
  lastSignedIn: string | null;
  createdAt: string;
  updatedAt: string;
};

type FallbackActivityRecord = {
  id: number;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  details: string | null;
  createdAt: string;
};

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

function hashSecret(secret: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(secret, salt, HASH_KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const [salt, hashHex] = storedHash.split(":");
  if (!salt || !hashHex) return false;
  const calculated = scryptSync(secret, salt, HASH_KEY_LENGTH);
  const expected = Buffer.from(hashHex, "hex");
  if (calculated.length !== expected.length) return false;
  return timingSafeEqual(calculated, expected);
}

async function readFallbackFile<T>(filePath: string, defaultValue: T): Promise<T> {
  await mkdir(fallbackDir, { recursive: true });
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

async function writeFallbackFile<T>(filePath: string, data: T): Promise<void> {
  await mkdir(fallbackDir, { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

function buildMasterFromEnv(): MasterCredentialRecord | null {
  const email = normalizeEmail(ENV.adminLoginEmail);
  const password = ENV.adminLoginPassword;
  if (!email || !password) return null;

  const recoveryKey = ENV.adminRecoveryKey || password;
  return {
    id: 1,
    email,
    passwordHash: hashSecret(password),
    recoveryKeyHash: hashSecret(recoveryKey),
  };
}

async function readFallbackMasterCredential(): Promise<MasterCredentialRecord | null> {
  return await readFallbackFile<MasterCredentialRecord | null>(fallbackMasterFile, null);
}

async function writeFallbackMasterCredential(record: MasterCredentialRecord): Promise<void> {
  await writeFallbackFile(fallbackMasterFile, record);
}

async function readFallbackSubAdmins(): Promise<FallbackSubAdminRecord[]> {
  return await readFallbackFile<FallbackSubAdminRecord[]>(fallbackSubAdminsFile, []);
}

async function writeFallbackSubAdmins(records: FallbackSubAdminRecord[]): Promise<void> {
  await writeFallbackFile(fallbackSubAdminsFile, records);
}

async function readFallbackActivity(): Promise<FallbackActivityRecord[]> {
  return await readFallbackFile<FallbackActivityRecord[]>(fallbackActivityFile, []);
}

async function writeFallbackActivity(records: FallbackActivityRecord[]): Promise<void> {
  await writeFallbackFile(fallbackActivityFile, records);
}

async function getLatestMasterCredential(): Promise<MasterCredentialRecord | null> {
  const db = await getDb();
  if (!db) {
    return await readFallbackMasterCredential();
  }

  const rows = await db
    .select({
      id: adminMasterCredentials.id,
      email: adminMasterCredentials.email,
      passwordHash: adminMasterCredentials.passwordHash,
      recoveryKeyHash: adminMasterCredentials.recoveryKeyHash,
    })
    .from(adminMasterCredentials)
    .orderBy(desc(adminMasterCredentials.id))
    .limit(1);

  return rows[0] ?? null;
}

async function bootstrapMasterCredentialIfMissing(): Promise<MasterCredentialRecord | null> {
  const existing = await getLatestMasterCredential();
  if (existing) return existing;

  const seeded = buildMasterFromEnv();
  if (!seeded) return null;

  const db = await getDb();
  if (!db) {
    await writeFallbackMasterCredential(seeded);
  } else {
    await db.insert(adminMasterCredentials).values({
      email: seeded.email,
      passwordHash: seeded.passwordHash,
      recoveryKeyHash: seeded.recoveryKeyHash,
    });
  }

  await upsertUser({
    openId: `local-admin:${seeded.email}`,
    email: seeded.email,
    name: "Master Admin",
    loginMethod: "local",
    role: "admin",
    lastSignedIn: new Date(),
  });

  return (await getLatestMasterCredential()) ?? seeded;
}

export async function loginMasterAdmin(input: {
  email: string;
  password: string;
}): Promise<LoginResult> {
  const email = normalizeEmail(input.email);
  const master = (await bootstrapMasterCredentialIfMissing()) ?? (await getLatestMasterCredential());
  if (!master) {
    throw new Error("Master admin credentials are not configured");
  }

  const validEmail = email === normalizeEmail(master.email);
  const validPassword = verifySecret(input.password, master.passwordHash);
  if (!validEmail || !validPassword) {
    throw new Error("Invalid email or password");
  }

  await upsertUser({
    openId: `local-admin:${master.email}`,
    email: master.email,
    name: "Master Admin",
    loginMethod: "local",
    role: "admin",
    lastSignedIn: new Date(),
  });

  return {
    openId: `local-admin:${master.email}`,
    email: master.email,
    name: "Master Admin",
  };
}

export async function loginSubAdmin(input: {
  email: string;
  password: string;
}): Promise<LoginResult> {
  const email = normalizeEmail(input.email);
  const db = await getDb();
  if (!db) {
    const fallbackRecords = await readFallbackSubAdmins();
    const account = fallbackRecords.find(
      (record) => record.email === email && record.status === "active"
    );
    if (!account || !verifySecret(input.password, account.passwordHash)) {
      throw new Error("Invalid email or password");
    }

    account.lastSignedIn = new Date().toISOString();
    account.updatedAt = new Date().toISOString();
    await writeFallbackSubAdmins(fallbackRecords);

    await upsertUser({
      openId: `local-sub-admin:${email}`,
      email,
      name: account.fullName,
      loginMethod: "local",
      role: "sub_admin",
      lastSignedIn: new Date(),
    });

    return {
      openId: `local-sub-admin:${email}`,
      email,
      name: account.fullName,
    };
  }

  const rows = await db
    .select()
    .from(subAdminAccounts)
    .where(and(eq(subAdminAccounts.email, email), eq(subAdminAccounts.status, "active")))
    .limit(1);
  const account = rows[0];
  if (!account || !verifySecret(input.password, account.passwordHash)) {
    throw new Error("Invalid email or password");
  }

  await db
    .update(subAdminAccounts)
    .set({ lastSignedIn: new Date(), updatedAt: new Date() })
    .where(eq(subAdminAccounts.id, account.id));

  await upsertUser({
    openId: `local-sub-admin:${email}`,
    email,
    name: account.fullName,
    loginMethod: "local",
    role: "sub_admin",
    lastSignedIn: new Date(),
  });

  return {
    openId: `local-sub-admin:${email}`,
    email,
    name: account.fullName,
  };
}

export async function getMasterSecurityInfo() {
  const master = (await bootstrapMasterCredentialIfMissing()) ?? (await getLatestMasterCredential());
  if (!master) {
    throw new Error("Master admin credentials are not configured");
  }

  return {
    email: master.email,
    hasRecoveryKey: Boolean(master.recoveryKeyHash),
  };
}

export async function updateMasterCredentials(input: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
  newRecoveryKey?: string;
}) {
  const master = (await bootstrapMasterCredentialIfMissing()) ?? (await getLatestMasterCredential());
  if (!master) {
    throw new Error("Master admin credentials are not configured");
  }

  if (!verifySecret(input.currentPassword, master.passwordHash)) {
    throw new Error("Current password is invalid");
  }

  const nextEmail = input.newEmail ? normalizeEmail(input.newEmail) : master.email;
  const nextMaster: MasterCredentialRecord = {
    ...master,
    email: nextEmail,
    passwordHash: input.newPassword ? hashSecret(input.newPassword) : master.passwordHash,
    recoveryKeyHash: input.newRecoveryKey ? hashSecret(input.newRecoveryKey) : master.recoveryKeyHash,
  };

  const db = await getDb();
  if (!db) {
    await writeFallbackMasterCredential(nextMaster);
  } else {
    await db
      .update(adminMasterCredentials)
      .set({
        email: nextMaster.email,
        passwordHash: nextMaster.passwordHash,
        recoveryKeyHash: nextMaster.recoveryKeyHash,
        updatedAt: new Date(),
      })
      .where(eq(adminMasterCredentials.id, master.id));
  }

  await upsertUser({
    openId: `local-admin:${nextEmail}`,
    email: nextEmail,
    name: "Master Admin",
    loginMethod: "local",
    role: "admin",
    lastSignedIn: new Date(),
  });

  return {
    email: nextEmail,
    recoveryKeyUpdated: Boolean(input.newRecoveryKey),
    passwordUpdated: Boolean(input.newPassword),
  };
}

export async function recoverMasterPassword(input: {
  email: string;
  recoveryKey: string;
  newPassword: string;
}) {
  const master = (await bootstrapMasterCredentialIfMissing()) ?? (await getLatestMasterCredential());
  if (!master) {
    throw new Error("Master admin credentials are not configured");
  }

  if (normalizeEmail(input.email) !== normalizeEmail(master.email)) {
    throw new Error("Invalid recovery details");
  }
  if (!verifySecret(input.recoveryKey, master.recoveryKeyHash)) {
    throw new Error("Invalid recovery details");
  }

  const db = await getDb();
  if (!db) {
    await writeFallbackMasterCredential({
      ...master,
      passwordHash: hashSecret(input.newPassword),
    });
  } else {
    await db
      .update(adminMasterCredentials)
      .set({
        passwordHash: hashSecret(input.newPassword),
        updatedAt: new Date(),
      })
      .where(eq(adminMasterCredentials.id, master.id));
  }

  return { success: true } as const;
}

export async function listSubAdmins() {
  const db = await getDb();
  if (!db) {
    const rows = await readFallbackSubAdmins();
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return await db
    .select({
      id: subAdminAccounts.id,
      fullName: subAdminAccounts.fullName,
      email: subAdminAccounts.email,
      status: subAdminAccounts.status,
      createdBy: subAdminAccounts.createdBy,
      lastSignedIn: subAdminAccounts.lastSignedIn,
      createdAt: subAdminAccounts.createdAt,
      updatedAt: subAdminAccounts.updatedAt,
    })
    .from(subAdminAccounts)
    .orderBy(desc(subAdminAccounts.createdAt));
}

export async function createSubAdmin(input: {
  fullName: string;
  email: string;
  password: string;
  createdBy: string;
}) {
  const email = normalizeEmail(input.email);
  const db = await getDb();

  if (!db) {
    const fallbackRows = await readFallbackSubAdmins();
    if (fallbackRows.length >= MAX_SUB_ADMINS) {
      throw new Error(`Sub-admin limit reached (${MAX_SUB_ADMINS})`);
    }

    const duplicate = fallbackRows.some((record) => record.email === email);
    if (duplicate) {
      throw new Error("A sub-admin with this email already exists");
    }

    const nextId =
      fallbackRows.reduce((max, current) => Math.max(max, current.id), 0) + 1;
    const now = new Date().toISOString();

    fallbackRows.push({
      id: nextId,
      fullName: input.fullName.trim(),
      email,
      passwordHash: hashSecret(input.password),
      status: "active",
      createdBy: input.createdBy,
      lastSignedIn: null,
      createdAt: now,
      updatedAt: now,
    });
    await writeFallbackSubAdmins(fallbackRows);

    await upsertUser({
      openId: `local-sub-admin:${email}`,
      email,
      name: input.fullName.trim(),
      loginMethod: "local",
      role: "sub_admin",
      lastSignedIn: new Date(),
    });

    return { success: true } as const;
  }

  const totalRows = await db.select({ id: subAdminAccounts.id }).from(subAdminAccounts);
  if (totalRows.length >= MAX_SUB_ADMINS) {
    throw new Error(`Sub-admin limit reached (${MAX_SUB_ADMINS})`);
  }

  const existing = await db
    .select({ id: subAdminAccounts.id })
    .from(subAdminAccounts)
    .where(eq(subAdminAccounts.email, email))
    .limit(1);
  if (existing.length > 0) {
    throw new Error("A sub-admin with this email already exists");
  }

  await db.insert(subAdminAccounts).values({
    fullName: input.fullName.trim(),
    email,
    passwordHash: hashSecret(input.password),
    status: "active",
    createdBy: input.createdBy,
  });

  await upsertUser({
    openId: `local-sub-admin:${email}`,
    email,
    name: input.fullName.trim(),
    loginMethod: "local",
    role: "sub_admin",
    lastSignedIn: new Date(),
  });

  return { success: true } as const;
}

export async function deleteSubAdmin(input: { id: number }) {
  const db = await getDb();
  if (!db) {
    const rows = await readFallbackSubAdmins();
    const target = rows.find((record) => record.id === input.id);
    if (!target) {
      throw new Error("Sub-admin account not found");
    }
    await writeFallbackSubAdmins(rows.filter((record) => record.id !== input.id));
    return { success: true } as const;
  }

  const targetRows = await db
    .select({ id: subAdminAccounts.id, email: subAdminAccounts.email })
    .from(subAdminAccounts)
    .where(eq(subAdminAccounts.id, input.id))
    .limit(1);
  const target = targetRows[0];
  if (!target) {
    throw new Error("Sub-admin account not found");
  }

  await db.delete(subAdminAccounts).where(eq(subAdminAccounts.id, input.id));
  await db.delete(users).where(eq(users.openId, `local-sub-admin:${target.email}`));

  return { success: true } as const;
}

export async function logAdminActivity(input: {
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  details?: string | null;
}) {
  const db = await getDb();
  if (!db) {
    const rows = await readFallbackActivity();
    const nextId = rows.reduce((max, current) => Math.max(max, current.id), 0) + 1;
    rows.push({
      id: nextId,
      actorEmail: normalizeEmail(input.actorEmail),
      actorRole: input.actorRole,
      action: input.action,
      details: input.details ?? null,
      createdAt: new Date().toISOString(),
    });
    await writeFallbackActivity(rows);
    return;
  }

  await db.insert(adminActivityLogs).values({
    actorEmail: normalizeEmail(input.actorEmail),
    actorRole: input.actorRole,
    action: input.action,
    details: input.details ?? null,
  });
}

export async function listAdminActivity(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) {
    const rows = await readFallbackActivity();
    return rows
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(offset, offset + limit);
  }

  return await db
    .select()
    .from(adminActivityLogs)
    .orderBy(desc(adminActivityLogs.createdAt))
    .limit(limit)
    .offset(offset);
}

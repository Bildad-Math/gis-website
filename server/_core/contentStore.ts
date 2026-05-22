import { randomUUID } from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { websiteContent } from "../../drizzle/schema";
import { getDb } from "../db";

export type WebsiteContentType = "update" | "campaign" | "event";
export type WebsiteContentStatus = "draft" | "published";

export type WebsiteContentItem = {
  id: string;
  type: WebsiteContentType;
  title: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string | null;
  published: boolean;
  featured: boolean;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  venue: string | null;
  slug: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

type CreateWebsiteContentInput = {
  type: WebsiteContentType;
  title: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string | null;
  published: boolean;
  featured: boolean;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  venue: string | null;
  publishedAt?: string | null;
};

export type UpdateWebsiteContentInput = Partial<CreateWebsiteContentInput> & {
  id: string;
};

function toItem(row: typeof websiteContent.$inferSelect): WebsiteContentItem {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    summary: row.summary,
    body: row.body,
    category: row.category,
    imageUrl: row.imageUrl,
    published: row.published,
    featured: row.featured,
    eventDate: row.eventDate,
    eventTime: row.eventTime,
    location: row.location,
    venue: row.venue,
    slug: row.slug,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}

export async function listWebsiteContent(type?: WebsiteContentType, includeDrafts = false) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const whereClause = type
    ? includeDrafts
      ? eq(websiteContent.type, type)
      : and(eq(websiteContent.type, type), eq(websiteContent.published, true))
    : includeDrafts
      ? undefined
      : eq(websiteContent.published, true);

  const rows = whereClause
    ? await db.select().from(websiteContent).where(whereClause).orderBy(desc(websiteContent.updatedAt))
    : await db.select().from(websiteContent).orderBy(desc(websiteContent.updatedAt));

  return rows.map(toItem);
}

export async function createWebsiteContent(input: CreateWebsiteContentInput) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const now = new Date();
  const id = randomUUID();
  const slug = slugify(input.title);

  await db.insert(websiteContent).values({
    id,
    type: input.type,
    title: input.title,
    summary: input.summary,
    body: input.body,
    category: input.category,
    imageUrl: input.imageUrl,
    published: input.published,
    featured: input.featured,
    eventDate: input.eventDate,
    eventTime: input.eventTime,
    location: input.location,
    venue: input.venue,
    slug,
    createdAt: now,
    updatedAt: now,
    publishedAt: input.published ? (input.publishedAt ? new Date(input.publishedAt) : now) : null,
  });

  const inserted = await db.select().from(websiteContent).where(eq(websiteContent.id, id)).limit(1);
  if (inserted.length === 0) {
    throw new Error("Failed to create content item");
  }

  return toItem(inserted[0]);
}

export async function updateWebsiteContent(input: UpdateWebsiteContentInput) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const currentRows = await db.select().from(websiteContent).where(eq(websiteContent.id, input.id)).limit(1);
  if (currentRows.length === 0) {
    throw new Error("Content item not found");
  }

  const current = currentRows[0];
  const now = new Date();
  const nextTitle = input.title ?? current.title;
  const nextPublished = input.published ?? current.published;

  await db
    .update(websiteContent)
    .set({
      type: input.type ?? current.type,
      title: nextTitle,
      summary: input.summary ?? current.summary,
      body: input.body ?? current.body,
      category: input.category ?? current.category,
      imageUrl: input.imageUrl !== undefined ? input.imageUrl : current.imageUrl,
      published: nextPublished,
      featured: input.featured ?? current.featured,
      eventDate: input.eventDate !== undefined ? input.eventDate : current.eventDate,
      eventTime: input.eventTime !== undefined ? input.eventTime : current.eventTime,
      location: input.location !== undefined ? input.location : current.location,
      venue: input.venue !== undefined ? input.venue : current.venue,
      slug: slugify(nextTitle),
      updatedAt: now,
      publishedAt: nextPublished ? (current.publishedAt ?? now) : null,
    })
    .where(eq(websiteContent.id, input.id));

  const updatedRows = await db.select().from(websiteContent).where(eq(websiteContent.id, input.id)).limit(1);
  if (updatedRows.length === 0) {
    throw new Error("Failed to update content item");
  }

  return toItem(updatedRows[0]);
}

export async function deleteWebsiteContent(id: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.delete(websiteContent).where(eq(websiteContent.id, id));
}

import { and, desc, eq, sql } from 'drizzle-orm';
import type { INewsletterRepository, NewsletterPage } from '../../../domain/repositories/newsletter.repository';
import type { CreateNewsletterInput, Newsletter, NewsletterSummary } from '../../../domain/entities/newsletter';
import { db } from '../client';
import { newsletters } from '../schema';

export class DrizzleNewsletterRepository implements INewsletterRepository {
  async create(input: CreateNewsletterInput): Promise<Newsletter> {
    const [row] = await db
      .insert(newsletters)
      .values({
        sender: input.sender,
        subject: input.subject,
        receivedAt: input.receivedAt,
        rawHtml: input.rawHtml,
        plainText: input.plainText,
      })
      .returning();

    return {
      id: row.id,
      sender: row.sender,
      subject: row.subject,
      receivedAt: row.receivedAt,
      rawHtml: row.rawHtml ?? null,
      plainText: row.plainText ?? null,
      createdAt: row.createdAt,
    };
  }

  async existsBySubjectAndSender(subject: string, sender: string): Promise<boolean> {
    const [row] = await db
      .select({ id: newsletters.id })
      .from(newsletters)
      .where(and(eq(newsletters.subject, subject), eq(newsletters.sender, sender)))
      .limit(1);

    return !!row;
  }

  async list(page: number, limit: number): Promise<NewsletterPage> {
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(newsletters);

    const rows = await db
      .select({
        id: newsletters.id,
        sender: newsletters.sender,
        subject: newsletters.subject,
        receivedAt: newsletters.receivedAt,
        createdAt: newsletters.createdAt,
      })
      .from(newsletters)
      .orderBy(desc(newsletters.receivedAt))
      .limit(limit)
      .offset((page - 1) * limit);

    const data: NewsletterSummary[] = rows.map((row) => ({
      id: row.id,
      sender: row.sender,
      subject: row.subject,
      receivedAt: row.receivedAt,
      createdAt: row.createdAt,
    }));

    return { data, meta: { total, page, limit } };
  }

  async findById(id: string): Promise<Newsletter | null> {
    const [row] = await db
      .select()
      .from(newsletters)
      .where(eq(newsletters.id, id))
      .limit(1);

    if (!row) return null;

    return {
      id: row.id,
      sender: row.sender,
      subject: row.subject,
      receivedAt: row.receivedAt,
      rawHtml: row.rawHtml ?? null,
      plainText: row.plainText ?? null,
      createdAt: row.createdAt,
    };
  }
}

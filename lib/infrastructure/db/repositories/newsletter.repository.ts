import { and, desc, eq, sql, type SQL } from 'drizzle-orm';
import type { INewsletterRepository, NewsletterPage } from '../../../domain/repositories/newsletter.repository';
import type { CreateChunkInput } from '../../../domain/entities/chunk';
import type {
  CreateNewsletterInput,
  Newsletter,
  NewsletterIdentity,
  NewsletterSummary,
} from '../../../domain/entities/newsletter';
import { db } from '../client';
import { chunks, newsletters } from '../schema';

type NewsletterRow = typeof newsletters.$inferSelect;

function toNewsletter(row: NewsletterRow): Newsletter {
  return {
    id: row.id,
    messageId: row.messageId ?? null,
    sender: row.sender,
    subject: row.subject,
    receivedAt: row.receivedAt,
    rawHtml: row.rawHtml ?? null,
    plainText: row.plainText ?? null,
    createdAt: row.createdAt,
  };
}

function identityFilter(identity: NewsletterIdentity): SQL | undefined {
  if (identity.messageId) return eq(newsletters.messageId, identity.messageId);

  return and(
    eq(newsletters.sender, identity.sender),
    eq(newsletters.subject, identity.subject),
    eq(newsletters.receivedAt, identity.receivedAt),
  );
}

export class DrizzleNewsletterRepository implements INewsletterRepository {
  async createWithChunks(input: CreateNewsletterInput, chunkInputs: CreateChunkInput[]): Promise<Newsletter> {
    return db.transaction(async (tx) => {
      const [row] = await tx.insert(newsletters).values(input).returning();

      if (chunkInputs.length > 0) {
        await tx.insert(chunks).values(chunkInputs.map((chunk) => ({ ...chunk, newsletterId: row.id })));
      }

      return toNewsletter(row);
    });
  }

  async isAlreadyIngested(identity: NewsletterIdentity): Promise<boolean> {
    const [row] = await db
      .select({ id: newsletters.id })
      .from(newsletters)
      .where(identityFilter(identity))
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

    const data: NewsletterSummary[] = rows;

    return { data, meta: { total, page, limit } };
  }

  async findById(id: string): Promise<Newsletter | null> {
    const [row] = await db
      .select()
      .from(newsletters)
      .where(eq(newsletters.id, id))
      .limit(1);

    return row ? toNewsletter(row) : null;
  }
}

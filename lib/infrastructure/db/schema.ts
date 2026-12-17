import { customType, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

const vector = customType<{ data: number[]; driverData: string }>({
  dataType() {
    return 'vector(768)';
  },
  toDriver(value: number[]): string {
    return `[${value.join(',')}]`;
  },
  fromDriver(value: string): number[] {
    return value.slice(1, -1).split(',').map(Number);
  },
});

export const newsletters = pgTable('newsletters', {
  id: uuid('id').primaryKey().defaultRandom(),
  messageId: text('message_id').unique(),
  sender: text('sender').notNull(),
  subject: text('subject').notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull(),
  rawHtml: text('raw_html'),
  plainText: text('plain_text'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const chunks = pgTable('chunks', {
  id: uuid('id').primaryKey().defaultRandom(),
  newsletterId: uuid('newsletter_id')
    .references(() => newsletters.id, { onDelete: 'cascade' })
    .notNull(),
  content: text('content').notNull(),
  chunkIndex: integer('chunk_index').notNull(),
  embedding: vector('embedding'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

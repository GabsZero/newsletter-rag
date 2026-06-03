import pino from 'pino';
import { IngestNewslettersUseCase } from '../../application/use-cases/ingest-newsletters.use-case';
import { ImapEmailSource } from '../email/imap-email-source';
import { OllamaEmbeddingService } from '../embedding/ollama-embedding.service';
import { DrizzleNewsletterRepository } from '../db/repositories/newsletter.repository';
import { PgChunkRepository } from '../db/repositories/chunk.repository';
import { TextChunker } from '../text/text-chunker';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

export function createIngestUseCase(): IngestNewslettersUseCase {
  const logger = pino({ name: 'newslecter-rag' });

  const emailSource = new ImapEmailSource({
    host: requireEnv('IMAP_HOST'),
    port: parseInt(requireEnv('IMAP_PORT'), 10),
    user: requireEnv('IMAP_USER'),
    password: requireEnv('IMAP_PASSWORD'),
    tls: process.env.IMAP_TLS === 'true',
    tlsOptions: { rejectUnauthorized: process.env.IMAP_TLS_REJECT_UNAUTHORIZED !== 'false' },
    mailbox: process.env.IMAP_MAILBOX ?? 'INBOX',
  });

  return new IngestNewslettersUseCase(
    emailSource,
    new DrizzleNewsletterRepository(),
    new PgChunkRepository(),
    new OllamaEmbeddingService(),
    new TextChunker(),
    logger,
  );
}

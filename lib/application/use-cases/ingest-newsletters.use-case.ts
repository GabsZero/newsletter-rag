import type { Logger } from 'pino';
import type { IEmailSource } from '../../domain/services/email-source.service';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IChunker } from '../../domain/services/chunker.service';
import type { INewsletterRepository } from '../../domain/repositories/newsletter.repository';
import type { CreateChunkInput } from '../../domain/entities/chunk';
import type { RawEmail } from '../../domain/value-objects/raw-email';

export interface IngestResult {
  processed: number;
  skipped: number;
  failed: number;
  totalChunks: number;
}

export class IngestNewslettersUseCase {
  constructor(
    private readonly emailSource: IEmailSource,
    private readonly newsletterRepo: INewsletterRepository,
    private readonly embeddingService: IEmbeddingService,
    private readonly chunker: IChunker,
    private readonly logger: Logger,
  ) {}

  async execute(): Promise<IngestResult> {
    const emails = await this.emailSource.fetchUnread();
    this.logger.info({ count: emails.length }, 'Fetched unread emails');

    const result: IngestResult = { processed: 0, skipped: 0, failed: 0, totalChunks: 0 };

    for (const email of emails) {
      await this.ingestSafely(email, result);
    }

    return result;
  }

  private async ingestSafely(email: RawEmail, result: IngestResult): Promise<void> {
    try {
      const chunkCount = await this.ingest(email);
      if (chunkCount === null) {
        result.skipped++;
        return;
      }
      result.processed++;
      result.totalChunks += chunkCount;
    } catch (err) {
      this.logger.error({ err, subject: email.subject, messageId: email.messageId }, 'Failed to ingest newsletter');
      result.failed++;
    }
  }

  /** Returns the number of chunks stored, or null when the email was already ingested. */
  private async ingest(email: RawEmail): Promise<number | null> {
    const identity = { messageId: email.messageId, sender: email.from, subject: email.subject, receivedAt: email.receivedAt };

    if (await this.newsletterRepo.isAlreadyIngested(identity)) {
      this.logger.info({ subject: email.subject, messageId: email.messageId }, 'Skipping duplicate newsletter');
      return null;
    }

    const chunks = await this.embedChunks(email.text ?? this.stripHtml(email.html ?? ''));
    await this.newsletterRepo.createWithChunks({ ...identity, rawHtml: email.html, plainText: email.text }, chunks);

    this.logger.info({ sender: email.from, subject: email.subject, chunks: chunks.length }, 'Newsletter ingested');
    return chunks.length;
  }

  private async embedChunks(source: string): Promise<CreateChunkInput[]> {
    const chunks: CreateChunkInput[] = [];
    for (const [chunkIndex, content] of this.chunker.chunk(source).entries()) {
      chunks.push({ content, chunkIndex, embedding: await this.embeddingService.embed(content) });
    }
    return chunks;
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

import type { Logger } from 'pino';
import type { IEmailSource } from '../../domain/services/email-source.service';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IChunker } from '../../domain/services/chunker.service';
import type { INewsletterRepository } from '../../domain/repositories/newsletter.repository';
import type { IChunkRepository } from '../../domain/repositories/chunk.repository';
import type { CreateChunkInput } from '../../domain/entities/chunk';

export interface IngestResult {
  processed: number;
  skipped: number;
  totalChunks: number;
}

export class IngestNewslettersUseCase {
  constructor(
    private readonly emailSource: IEmailSource,
    private readonly newsletterRepo: INewsletterRepository,
    private readonly chunkRepo: IChunkRepository,
    private readonly embeddingService: IEmbeddingService,
    private readonly chunker: IChunker,
    private readonly logger: Logger,
  ) {}

  async execute(): Promise<IngestResult> {
    const emails = await this.emailSource.fetchUnread();
    this.logger.info({ count: emails.length }, 'Fetched unread emails');

    let processed = 0;
    let skipped = 0;
    let totalChunks = 0;

    for (const email of emails) {
      const duplicate = await this.newsletterRepo.existsBySubjectAndSender(
        email.subject,
        email.from,
      );

      if (duplicate) {
        this.logger.info({ subject: email.subject }, 'Skipping duplicate newsletter');
        skipped++;
        continue;
      }

      const newsletter = await this.newsletterRepo.create({
        sender: email.from,
        subject: email.subject,
        receivedAt: email.receivedAt,
        rawHtml: email.html,
        plainText: email.text,
      });

      const source = email.text ?? this.stripHtml(email.html ?? '');
      const segments = this.chunker.chunk(source);

      const chunkInputs: CreateChunkInput[] = [];
      for (const [index, content] of segments.entries()) {
        const embedding = await this.embeddingService.embed(content);
        chunkInputs.push({ newsletterId: newsletter.id, content, chunkIndex: index, embedding });
      }

      await this.chunkRepo.createMany(chunkInputs);

      this.logger.info(
        { sender: email.from, subject: email.subject, chunks: segments.length },
        'Newsletter ingested',
      );

      processed++;
      totalChunks += segments.length;
    }

    return { processed, skipped, totalChunks };
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

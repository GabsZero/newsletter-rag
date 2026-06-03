import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IngestNewslettersUseCase } from './ingest-newsletters.use-case';
import type { IEmailSource } from '../../domain/services/email-source.service';
import type { INewsletterRepository } from '../../domain/repositories/newsletter.repository';
import type { IChunkRepository } from '../../domain/repositories/chunk.repository';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IChunker } from '../../domain/services/chunker.service';
import type { Logger } from 'pino';

const makeEmail = () => ({
  from: 'sender@example.com',
  subject: 'Weekly Digest',
  receivedAt: new Date('2025-01-10'),
  html: '<p>hello</p>',
  text: 'hello world',
});

const makeNewsletter = () => ({
  id: 'nl-1',
  sender: 'sender@example.com',
  subject: 'Weekly Digest',
  receivedAt: new Date('2025-01-10'),
  rawHtml: '<p>hello</p>',
  plainText: 'hello world',
  createdAt: new Date(),
});

describe('IngestNewslettersUseCase', () => {
  let emailSource: IEmailSource;
  let newsletterRepo: INewsletterRepository;
  let chunkRepo: IChunkRepository;
  let embeddingService: IEmbeddingService;
  let chunker: IChunker;
  let logger: Logger;
  let useCase: IngestNewslettersUseCase;

  beforeEach(() => {
    emailSource = { fetchUnread: vi.fn() };
    newsletterRepo = { create: vi.fn(), existsBySubjectAndSender: vi.fn(), list: vi.fn(), findById: vi.fn() };
    chunkRepo = { createMany: vi.fn() };
    embeddingService = { embed: vi.fn() };
    chunker = { chunk: vi.fn() };
    logger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } as unknown as Logger;

    useCase = new IngestNewslettersUseCase(
      emailSource, newsletterRepo, chunkRepo, embeddingService, chunker, logger,
    );
  });

  it('returns zero counts when inbox is empty', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([]);
    expect(await useCase.execute()).toEqual({ processed: 0, skipped: 0, totalChunks: 0 });
  });

  it('skips already-ingested newsletters', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(newsletterRepo.existsBySubjectAndSender).mockResolvedValue(true);

    const result = await useCase.execute();

    expect(result).toEqual({ processed: 0, skipped: 1, totalChunks: 0 });
    expect(newsletterRepo.create).not.toHaveBeenCalled();
  });

  it('processes a new newsletter end-to-end', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(newsletterRepo.existsBySubjectAndSender).mockResolvedValue(false);
    vi.mocked(newsletterRepo.create).mockResolvedValue(makeNewsletter());
    vi.mocked(chunker.chunk).mockReturnValue(['chunk one', 'chunk two']);
    vi.mocked(embeddingService.embed).mockResolvedValue([0.1, 0.2]);

    const result = await useCase.execute();

    expect(result).toEqual({ processed: 1, skipped: 0, totalChunks: 2 });
    expect(chunkRepo.createMany).toHaveBeenCalledWith([
      { newsletterId: 'nl-1', content: 'chunk one', chunkIndex: 0, embedding: [0.1, 0.2] },
      { newsletterId: 'nl-1', content: 'chunk two', chunkIndex: 1, embedding: [0.1, 0.2] },
    ]);
  });

  it('uses plain text over stripped HTML when available', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(newsletterRepo.existsBySubjectAndSender).mockResolvedValue(false);
    vi.mocked(newsletterRepo.create).mockResolvedValue(makeNewsletter());
    vi.mocked(chunker.chunk).mockReturnValue(['chunk']);
    vi.mocked(embeddingService.embed).mockResolvedValue([0.1]);

    await useCase.execute();

    expect(chunker.chunk).toHaveBeenCalledWith('hello world');
  });
});

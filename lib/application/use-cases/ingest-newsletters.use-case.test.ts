import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IngestNewslettersUseCase } from './ingest-newsletters.use-case';
import type { IEmailSource } from '../../domain/services/email-source.service';
import type { INewsletterRepository } from '../../domain/repositories/newsletter.repository';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IChunker } from '../../domain/services/chunker.service';
import type { RawEmail } from '../../domain/value-objects/raw-email';
import type { Logger } from 'pino';

const makeEmail = (overrides: Partial<RawEmail> = {}): RawEmail => ({
  messageId: '<issue-1@example.com>',
  from: 'sender@example.com',
  subject: 'Weekly Digest',
  receivedAt: new Date('2025-01-10'),
  html: '<p>hello</p>',
  text: 'hello world',
  ...overrides,
});

const makeNewsletter = () => ({
  id: 'nl-1',
  messageId: '<issue-1@example.com>',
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
  let embeddingService: IEmbeddingService;
  let chunker: IChunker;
  let logger: Logger;
  let useCase: IngestNewslettersUseCase;

  beforeEach(() => {
    emailSource = { fetchUnread: vi.fn() };
    newsletterRepo = { createWithChunks: vi.fn(), isAlreadyIngested: vi.fn(), list: vi.fn(), findById: vi.fn() };
    embeddingService = { embed: vi.fn() };
    chunker = { chunk: vi.fn() };
    logger = { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } as unknown as Logger;

    vi.mocked(newsletterRepo.isAlreadyIngested).mockResolvedValue(false);
    vi.mocked(newsletterRepo.createWithChunks).mockResolvedValue(makeNewsletter());

    useCase = new IngestNewslettersUseCase(emailSource, newsletterRepo, embeddingService, chunker, logger);
  });

  it('returns zero counts when inbox is empty', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([]);
    expect(await useCase.execute()).toEqual({ processed: 0, skipped: 0, failed: 0, totalChunks: 0 });
  });

  it('skips already-ingested newsletters', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(newsletterRepo.isAlreadyIngested).mockResolvedValue(true);

    const result = await useCase.execute();

    expect(result).toEqual({ processed: 0, skipped: 1, failed: 0, totalChunks: 0 });
    expect(newsletterRepo.createWithChunks).not.toHaveBeenCalled();
  });

  it('checks duplicates by message id, sender, subject and date', async () => {
    const email = makeEmail();
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([email]);
    vi.mocked(chunker.chunk).mockReturnValue([]);

    await useCase.execute();

    expect(newsletterRepo.isAlreadyIngested).toHaveBeenCalledWith({
      messageId: email.messageId,
      sender: email.from,
      subject: email.subject,
      receivedAt: email.receivedAt,
    });
  });

  it('saves the newsletter and its chunks together', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(chunker.chunk).mockReturnValue(['chunk one', 'chunk two']);
    vi.mocked(embeddingService.embed).mockResolvedValue([0.1, 0.2]);

    const result = await useCase.execute();

    expect(result).toEqual({ processed: 1, skipped: 0, failed: 0, totalChunks: 2 });
    expect(newsletterRepo.createWithChunks).toHaveBeenCalledWith(
      expect.objectContaining({ messageId: '<issue-1@example.com>', subject: 'Weekly Digest' }),
      [
        { content: 'chunk one', chunkIndex: 0, embedding: [0.1, 0.2] },
        { content: 'chunk two', chunkIndex: 1, embedding: [0.1, 0.2] },
      ],
    );
  });

  it('uses plain text over stripped HTML when available', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([makeEmail()]);
    vi.mocked(chunker.chunk).mockReturnValue(['chunk']);
    vi.mocked(embeddingService.embed).mockResolvedValue([0.1]);

    await useCase.execute();

    expect(chunker.chunk).toHaveBeenCalledWith('hello world');
  });

  it('saves nothing when embedding fails and moves on to the next email', async () => {
    vi.mocked(emailSource.fetchUnread).mockResolvedValue([
      makeEmail({ messageId: '<issue-1@example.com>' }),
      makeEmail({ messageId: '<issue-2@example.com>' }),
    ]);
    vi.mocked(chunker.chunk).mockReturnValue(['chunk']);
    vi.mocked(embeddingService.embed)
      .mockRejectedValueOnce(new Error('ollama down'))
      .mockResolvedValueOnce([0.1]);

    const result = await useCase.execute();

    expect(result).toEqual({ processed: 1, skipped: 0, failed: 1, totalChunks: 1 });
    expect(newsletterRepo.createWithChunks).toHaveBeenCalledTimes(1);
    expect(newsletterRepo.createWithChunks).toHaveBeenCalledWith(
      expect.objectContaining({ messageId: '<issue-2@example.com>' }),
      expect.any(Array),
    );
    expect(logger.error).toHaveBeenCalled();
  });
});

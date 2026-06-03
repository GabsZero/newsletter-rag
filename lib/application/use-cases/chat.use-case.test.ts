import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ChatUseCase } from './chat.use-case';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IVectorSearch } from '../../domain/services/vector-search.service';
import type { IPromptBuilder } from '../../domain/services/prompt-builder.service';
import type { ILlmService } from '../../domain/services/llm.service';
import type { SearchResult } from '../../domain/value-objects/search-result';

async function collect<T>(gen: AsyncGenerator<T>): Promise<T[]> {
  const items: T[] = [];
  for await (const item of gen) items.push(item);
  return items;
}

async function* tokens(...words: string[]) {
  for (const word of words) yield word;
}

const makeResult = (subject: string, sender: string): SearchResult => ({
  content: 'content',
  chunkIndex: 0,
  similarity: 0.9,
  newsletterSubject: subject,
  newsletterSender: sender,
  newsletterReceivedAt: new Date('2025-01-01'),
});

describe('ChatUseCase', () => {
  let embeddingService: IEmbeddingService;
  let vectorSearch: IVectorSearch;
  let promptBuilder: IPromptBuilder;
  let llmService: ILlmService;
  let useCase: ChatUseCase;

  beforeEach(() => {
    embeddingService = { embed: vi.fn().mockResolvedValue([0.1, 0.2]) };
    vectorSearch = { search: vi.fn().mockResolvedValue([makeResult('Digest', 'a@b.com')]) };
    promptBuilder = { build: vi.fn().mockReturnValue([{ role: 'user', content: 'q' }]) };
    llmService = { chatStream: vi.fn().mockReturnValue(tokens('Hello', ' world')) };

    useCase = new ChatUseCase(embeddingService, vectorSearch, promptBuilder, llmService);
  });

  it('yields token events from the LLM stream', async () => {
    const events = await collect(useCase.execute('test query', []));
    const tokenEvents = events.filter((e) => e.type === 'token');
    expect(tokenEvents).toEqual([
      { type: 'token', content: 'Hello' },
      { type: 'token', content: ' world' },
    ]);
  });

  it('yields a sources event as the last event', async () => {
    const events = await collect(useCase.execute('test query', []));
    const last = events[events.length - 1];
    expect(last.type).toBe('sources');
  });

  it('deduplicates sources from the same newsletter', async () => {
    vi.mocked(vectorSearch.search).mockResolvedValue([
      makeResult('Digest', 'a@b.com'),
      makeResult('Digest', 'a@b.com'),
    ]);

    const events = await collect(useCase.execute('q', []));
    const sourcesEvent = events.find((e) => e.type === 'sources');

    expect(sourcesEvent).toBeDefined();
    if (sourcesEvent?.type === 'sources') {
      expect(sourcesEvent.data).toHaveLength(1);
    }
  });

  it('passes conversation history to prompt builder', async () => {
    const history = [{ role: 'user' as const, content: 'previous' }];
    await collect(useCase.execute('new query', history));
    expect(promptBuilder.build).toHaveBeenCalledWith('new query', history, expect.any(Array));
  });

  it('embeds the query before searching', async () => {
    await collect(useCase.execute('my question', []));
    expect(embeddingService.embed).toHaveBeenCalledWith('my question');
    expect(vectorSearch.search).toHaveBeenCalledWith([0.1, 0.2], 5);
  });
});

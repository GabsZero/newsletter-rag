import type { IEmbeddingService } from '../../domain/services/embedding.service';
import type { IVectorSearch } from '../../domain/services/vector-search.service';
import type { IPromptBuilder } from '../../domain/services/prompt-builder.service';
import type { ILlmService } from '../../domain/services/llm.service';
import type { ChatMessage } from '../../domain/value-objects/chat-message';
import type { SearchResult } from '../../domain/value-objects/search-result';

export interface ChatSource {
  subject: string;
  sender: string;
  receivedAt: Date;
}

export type ChatEvent =
  | { type: 'token'; content: string }
  | { type: 'sources'; data: ChatSource[] };

const TOP_K = 5;

export class ChatUseCase {
  constructor(
    private readonly embeddingService: IEmbeddingService,
    private readonly vectorSearch: IVectorSearch,
    private readonly promptBuilder: IPromptBuilder,
    private readonly llmService: ILlmService,
  ) {}

  async *execute(query: string, history: ChatMessage[]): AsyncGenerator<ChatEvent> {
    const queryEmbedding = await this.embeddingService.embed(query);
    const results = await this.vectorSearch.search(queryEmbedding, TOP_K);
    const messages = this.promptBuilder.build(query, history, results);

    for await (const token of this.llmService.chatStream(messages)) {
      yield { type: 'token', content: token };
    }

    yield { type: 'sources', data: this.extractSources(results) };
  }

  private extractSources(results: SearchResult[]): ChatSource[] {
    const seen = new Set<string>();
    return results.filter((r) => {
      const key = `${r.newsletterSender}|${r.newsletterSubject}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((r) => ({
      subject: r.newsletterSubject,
      sender: r.newsletterSender,
      receivedAt: r.newsletterReceivedAt,
    }));
  }
}

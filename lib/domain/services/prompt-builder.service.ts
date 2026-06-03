import type { ChatMessage } from '../value-objects/chat-message';
import type { SearchResult } from '../value-objects/search-result';

export interface IPromptBuilder {
  build(query: string, history: ChatMessage[], context: SearchResult[]): ChatMessage[];
}

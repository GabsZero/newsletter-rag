import type { ChatMessage } from '../value-objects/chat-message';

export interface ILlmService {
  chatStream(messages: ChatMessage[]): AsyncGenerator<string>;
}

import { Ollama } from 'ollama';
import type { ILlmService } from '../../domain/services/llm.service';
import type { ChatMessage } from '../../domain/value-objects/chat-message';

export class OllamaLlmService implements ILlmService {
  private readonly client: Ollama;
  private readonly model: string;

  constructor(
    baseUrl: string = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434',
    model: string = process.env.OLLAMA_CHAT_MODEL ?? 'llama3.1:8b',
  ) {
    this.client = new Ollama({ host: baseUrl });
    this.model = model;
  }

  async *chatStream(messages: ChatMessage[]): AsyncGenerator<string> {
    const stream = await this.client.chat({
      model: this.model,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      if (chunk.message.content) {
        yield chunk.message.content;
      }
    }
  }
}

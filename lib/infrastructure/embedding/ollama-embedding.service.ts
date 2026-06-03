import { Ollama } from 'ollama';
import type { IEmbeddingService } from '../../domain/services/embedding.service';
import { EmbeddingError } from '../../domain/errors/ingestion.errors';

export class OllamaEmbeddingService implements IEmbeddingService {
  private readonly client: Ollama;
  private readonly model: string;

  constructor(
    baseUrl: string = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434',
    model: string = process.env.OLLAMA_EMBED_MODEL ?? 'nomic-embed-text',
  ) {
    this.client = new Ollama({ host: baseUrl });
    this.model = model;
  }

  async embed(text: string): Promise<number[]> {
    try {
      const response = await this.client.embed({ model: this.model, input: text });
      return response.embeddings[0];
    } catch (e) {
      throw new EmbeddingError(e);
    }
  }
}

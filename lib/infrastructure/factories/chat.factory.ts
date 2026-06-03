import { ChatUseCase } from '../../application/use-cases/chat.use-case';
import { OllamaEmbeddingService } from '../embedding/ollama-embedding.service';
import { PgVectorSearch } from '../rag/pgvector-search';
import { PromptBuilder } from '../rag/prompt-builder';
import { OllamaLlmService } from '../llm/ollama-llm.service';

export function createChatUseCase(): ChatUseCase {
  return new ChatUseCase(
    new OllamaEmbeddingService(),
    new PgVectorSearch(),
    new PromptBuilder(),
    new OllamaLlmService(),
  );
}

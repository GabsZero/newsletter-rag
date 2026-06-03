import type { IPromptBuilder } from '../../domain/services/prompt-builder.service';
import type { ChatMessage } from '../../domain/value-objects/chat-message';
import type { SearchResult } from '../../domain/value-objects/search-result';

const SYSTEM_TEMPLATE = `You are a personal knowledge assistant for newsletters.
Answer questions based ONLY on the newsletter content provided in the context below.
If the answer is not found in the context, say: "I don't have that information in your newsletters."
When referencing content, mention the newsletter subject and date.

CONTEXT (excerpts from your newsletters):
{context}`;

export class PromptBuilder implements IPromptBuilder {
  build(query: string, history: ChatMessage[], context: SearchResult[]): ChatMessage[] {
    const contextBlock = context
      .map((r) => {
        const date = r.newsletterReceivedAt.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
        return `[Newsletter: "${r.newsletterSubject}" from ${r.newsletterSender} on ${date}]\n${r.content}`;
      })
      .join('\n\n---\n\n');

    const systemMessage: ChatMessage = {
      role: 'system',
      content: SYSTEM_TEMPLATE.replace('{context}', contextBlock),
    };

    return [systemMessage, ...history, { role: 'user', content: query }];
  }
}

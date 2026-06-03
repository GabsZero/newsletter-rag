import { describe, it, expect } from 'vitest';
import { PromptBuilder } from './prompt-builder';
import type { SearchResult } from '../../domain/value-objects/search-result';
import type { ChatMessage } from '../../domain/value-objects/chat-message';

const builder = new PromptBuilder();

const makeResult = (overrides: Partial<SearchResult> = {}): SearchResult => ({
  content: 'Sample content from newsletter.',
  chunkIndex: 0,
  similarity: 0.9,
  newsletterSubject: 'Weekly Tech Digest',
  newsletterSender: 'editor@techdigest.com',
  newsletterReceivedAt: new Date('2025-01-15'),
  ...overrides,
});

describe('PromptBuilder', () => {
  it('always starts with a system message', () => {
    const messages = builder.build('query', [], [makeResult()]);
    expect(messages[0].role).toBe('system');
  });

  it('ends with the current user query', () => {
    const messages = builder.build('what is AI?', [], [makeResult()]);
    const last = messages[messages.length - 1];
    expect(last.role).toBe('user');
    expect(last.content).toBe('what is AI?');
  });

  it('inserts conversation history between system and user messages', () => {
    const history: ChatMessage[] = [
      { role: 'user', content: 'previous question' },
      { role: 'assistant', content: 'previous answer' },
    ];
    const messages = builder.build('follow-up', history, [makeResult()]);
    expect(messages).toHaveLength(4); // system + 2 history + user
    expect(messages[1].content).toBe('previous question');
    expect(messages[2].content).toBe('previous answer');
  });

  it('includes newsletter subject in system prompt', () => {
    const messages = builder.build('q', [], [makeResult({ newsletterSubject: 'AI Weekly' })]);
    expect(messages[0].content).toContain('AI Weekly');
  });

  it('includes newsletter sender in system prompt', () => {
    const messages = builder.build('q', [], [makeResult({ newsletterSender: 'news@example.com' })]);
    expect(messages[0].content).toContain('news@example.com');
  });

  it('includes chunk content in system prompt', () => {
    const messages = builder.build('q', [], [makeResult({ content: 'unique content xyz' })]);
    expect(messages[0].content).toContain('unique content xyz');
  });

  it('handles empty context gracefully', () => {
    const messages = builder.build('q', [], []);
    expect(messages[0].role).toBe('system');
    expect(messages.length).toBe(2); // system + user
  });
});

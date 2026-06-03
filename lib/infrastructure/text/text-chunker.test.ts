import { describe, it, expect } from 'vitest';
import { TextChunker } from './text-chunker';

const chunker = new TextChunker();

describe('TextChunker', () => {
  it('returns empty array for empty string', () => {
    expect(chunker.chunk('')).toEqual([]);
  });

  it('returns empty array for whitespace-only string', () => {
    expect(chunker.chunk('   \n\t  ')).toEqual([]);
  });

  it('returns single chunk when text fits within chunk size', () => {
    const text = 'Hello world';
    const result = chunker.chunk(text);
    expect(result).toHaveLength(1);
    expect(result[0]).toBe('Hello world');
  });

  it('normalizes internal whitespace', () => {
    const result = chunker.chunk('hello   \n  world');
    expect(result[0]).toBe('hello world');
  });

  it('produces multiple chunks for long text', () => {
    const text = 'word '.repeat(600); // ~3000 chars, exceeds 2048
    const result = chunker.chunk(text);
    expect(result.length).toBeGreaterThan(1);
  });

  it('each chunk does not exceed the chunk size', () => {
    const text = 'a'.repeat(5000);
    const result = chunker.chunk(text);
    for (const chunk of result) {
      expect(chunk.length).toBeLessThanOrEqual(2048);
    }
  });

  it('consecutive chunks share overlap content', () => {
    const text = 'a'.repeat(4000);
    const [first, second] = chunker.chunk(text);
    const overlapFromFirst = first.slice(-256);
    const startOfSecond = second.slice(0, 256);
    expect(overlapFromFirst).toBe(startOfSecond);
  });
});

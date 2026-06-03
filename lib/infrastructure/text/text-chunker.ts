import type { IChunker } from '../../domain/services/chunker.service';

// 512 tokens × ~4 chars/token = 2048 chars; overlap = 64 tokens × 4 = 256 chars
const CHUNK_SIZE = 2048;
const CHUNK_OVERLAP = 256;

export class TextChunker implements IChunker {
  chunk(text: string): string[] {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length === 0) return [];

    const result: string[] = [];
    let start = 0;

    while (start < normalized.length) {
      const end = Math.min(start + CHUNK_SIZE, normalized.length);
      result.push(normalized.slice(start, end));
      if (end === normalized.length) break;
      start += CHUNK_SIZE - CHUNK_OVERLAP;
    }

    return result;
  }
}

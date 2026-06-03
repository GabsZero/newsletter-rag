import type { IVectorSearch } from '../../domain/services/vector-search.service';
import type { SearchResult } from '../../domain/value-objects/search-result';
import { pool } from '../db/client';

interface ChunkRow {
  content: string;
  chunk_index: number;
  similarity: number;
  subject: string;
  sender: string;
  received_at: Date;
}

export class PgVectorSearch implements IVectorSearch {
  async search(queryEmbedding: number[], topK = 5): Promise<SearchResult[]> {
    const embeddingStr = `[${queryEmbedding.join(',')}]`;

    const { rows } = await pool.query<ChunkRow>(
      `SELECT
         c.content,
         c.chunk_index,
         1 - (c.embedding <=> $1::vector) AS similarity,
         n.subject,
         n.sender,
         n.received_at
       FROM chunks c
       JOIN newsletters n ON n.id = c.newsletter_id
       ORDER BY c.embedding <=> $1::vector
       LIMIT $2`,
      [embeddingStr, topK],
    );

    return rows.map((row) => ({
      content: row.content,
      chunkIndex: row.chunk_index,
      similarity: Number(row.similarity),
      newsletterSubject: row.subject,
      newsletterSender: row.sender,
      newsletterReceivedAt: new Date(row.received_at),
    }));
  }
}

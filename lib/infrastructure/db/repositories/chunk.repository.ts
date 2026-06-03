import type { IChunkRepository } from '../../../domain/repositories/chunk.repository';
import type { CreateChunkInput } from '../../../domain/entities/chunk';
import { pool } from '../client';

export class PgChunkRepository implements IChunkRepository {
  async createMany(inputs: CreateChunkInput[]): Promise<void> {
    if (inputs.length === 0) return;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      for (const input of inputs) {
        const embeddingStr = input.embedding ? `[${input.embedding.join(',')}]` : null;
        await client.query(
          `INSERT INTO chunks (newsletter_id, content, chunk_index, embedding)
           VALUES ($1, $2, $3, $4::vector)`,
          [input.newsletterId, input.content, input.chunkIndex, embeddingStr],
        );
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

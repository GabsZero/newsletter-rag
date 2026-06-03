import type { CreateChunkInput } from '../entities/chunk';

export interface IChunkRepository {
  createMany(chunks: CreateChunkInput[]): Promise<void>;
}

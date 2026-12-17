export interface Chunk {
  id: string;
  newsletterId: string;
  content: string;
  chunkIndex: number;
  embedding: number[] | null;
  createdAt: Date;
}

export type CreateChunkInput = Omit<Chunk, 'id' | 'newsletterId' | 'createdAt'>;

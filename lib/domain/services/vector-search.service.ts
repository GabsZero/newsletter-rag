import type { SearchResult } from '../value-objects/search-result';

export interface IVectorSearch {
  search(queryEmbedding: number[], topK?: number): Promise<SearchResult[]>;
}

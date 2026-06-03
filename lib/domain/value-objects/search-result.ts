export interface SearchResult {
  content: string;
  chunkIndex: number;
  similarity: number;
  newsletterSubject: string;
  newsletterSender: string;
  newsletterReceivedAt: Date;
}

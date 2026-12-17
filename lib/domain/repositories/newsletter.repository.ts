import type { CreateChunkInput } from '../entities/chunk';
import type {
  Newsletter,
  CreateNewsletterInput,
  NewsletterIdentity,
  NewsletterSummary,
} from '../entities/newsletter';

export interface NewsletterPage {
  data: NewsletterSummary[];
  meta: { total: number; page: number; limit: number };
}

export interface INewsletterRepository {
  /** Persists the newsletter and all of its chunks atomically: either everything is saved or nothing is. */
  createWithChunks(input: CreateNewsletterInput, chunks: CreateChunkInput[]): Promise<Newsletter>;
  /** Matches by Message-ID when present; otherwise by sender, subject and received date. */
  isAlreadyIngested(identity: NewsletterIdentity): Promise<boolean>;
  list(page: number, limit: number): Promise<NewsletterPage>;
  findById(id: string): Promise<Newsletter | null>;
}

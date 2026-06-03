import type { Newsletter, CreateNewsletterInput, NewsletterSummary } from '../entities/newsletter';

export interface NewsletterPage {
  data: NewsletterSummary[];
  meta: { total: number; page: number; limit: number };
}

export interface INewsletterRepository {
  create(input: CreateNewsletterInput): Promise<Newsletter>;
  existsBySubjectAndSender(subject: string, sender: string): Promise<boolean>;
  list(page: number, limit: number): Promise<NewsletterPage>;
  findById(id: string): Promise<Newsletter | null>;
}

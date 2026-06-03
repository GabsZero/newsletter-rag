import type { INewsletterRepository, NewsletterPage } from '../../domain/repositories/newsletter.repository';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export class ListNewslettersUseCase {
  constructor(private readonly newsletterRepo: INewsletterRepository) {}

  async execute(page: number, limit: number): Promise<NewsletterPage> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), MAX_LIMIT);
    return this.newsletterRepo.list(safePage, safeLimit);
  }
}

export { DEFAULT_LIMIT };

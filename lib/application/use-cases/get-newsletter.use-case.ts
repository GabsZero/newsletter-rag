import type { Newsletter } from '../../domain/entities/newsletter';
import type { INewsletterRepository } from '../../domain/repositories/newsletter.repository';
import { NewsletterNotFoundError } from '../../domain/errors/newsletter.errors';

export class GetNewsletterUseCase {
  constructor(private readonly newsletterRepo: INewsletterRepository) {}

  async execute(id: string): Promise<Newsletter> {
    const newsletter = await this.newsletterRepo.findById(id);
    if (!newsletter) throw new NewsletterNotFoundError(id);
    return newsletter;
  }
}

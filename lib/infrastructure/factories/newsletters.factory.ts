import { ListNewslettersUseCase } from '../../application/use-cases/list-newsletters.use-case';
import { GetNewsletterUseCase } from '../../application/use-cases/get-newsletter.use-case';
import { DrizzleNewsletterRepository } from '../db/repositories/newsletter.repository';

export function createListNewslettersUseCase(): ListNewslettersUseCase {
  return new ListNewslettersUseCase(new DrizzleNewsletterRepository());
}

export function createGetNewsletterUseCase(): GetNewsletterUseCase {
  return new GetNewsletterUseCase(new DrizzleNewsletterRepository());
}

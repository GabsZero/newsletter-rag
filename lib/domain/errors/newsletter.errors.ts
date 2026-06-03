export class NewsletterNotFoundError extends Error {
  constructor(id: string) {
    super(`Newsletter not found: ${id}`);
    this.name = 'NewsletterNotFoundError';
  }
}

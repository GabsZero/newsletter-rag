export interface Newsletter {
  id: string;
  sender: string;
  subject: string;
  receivedAt: Date;
  rawHtml: string | null;
  plainText: string | null;
  createdAt: Date;
}

export type CreateNewsletterInput = Omit<Newsletter, 'id' | 'createdAt'>;

export type NewsletterSummary = Omit<Newsletter, 'rawHtml' | 'plainText'>;

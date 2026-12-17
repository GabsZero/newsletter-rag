export interface Newsletter {
  id: string;
  messageId: string | null;
  sender: string;
  subject: string;
  receivedAt: Date;
  rawHtml: string | null;
  plainText: string | null;
  createdAt: Date;
}

export type CreateNewsletterInput = Omit<Newsletter, 'id' | 'createdAt'>;

export type NewsletterSummary = Omit<Newsletter, 'messageId' | 'rawHtml' | 'plainText'>;

export type NewsletterIdentity = Pick<Newsletter, 'messageId' | 'sender' | 'subject' | 'receivedAt'>;

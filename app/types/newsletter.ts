export interface NewsletterSummary {
  id: string;
  sender: string;
  subject: string;
  receivedAt: string;
  createdAt: string;
}

export interface NewsletterDetail extends NewsletterSummary {
  rawHtml: string | null;
  plainText: string | null;
}

export interface NewsletterListResponse {
  data: NewsletterSummary[];
  meta: { total: number; page: number; limit: number };
}

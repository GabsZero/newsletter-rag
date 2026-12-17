export interface RawEmail {
  messageId: string | null;
  from: string;
  subject: string;
  receivedAt: Date;
  html: string | null;
  text: string | null;
}

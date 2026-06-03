export interface RawEmail {
  from: string;
  subject: string;
  receivedAt: Date;
  html: string | null;
  text: string | null;
}

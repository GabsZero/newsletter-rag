import Imap from 'imap';
import { simpleParser } from 'mailparser';
import type { IEmailSource } from '../../domain/services/email-source.service';
import type { RawEmail } from '../../domain/value-objects/raw-email';
import { ImapConnectionError } from '../../domain/errors/ingestion.errors';

export interface ImapConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  tls: boolean;
  tlsOptions?: { rejectUnauthorized: boolean };
  mailbox: string;
}

export class ImapEmailSource implements IEmailSource {
  constructor(private readonly config: ImapConfig) { }

  async fetchUnread(): Promise<RawEmail[]> {
    return new Promise<RawEmail[]>((resolve, reject) => {
      const imap = new Imap(this.config);
      const emails: RawEmail[] = [];

      imap.once('ready', () => {
        imap.openBox(this.config.mailbox, false, (openErr) => {
          if (openErr) {
            imap.end();
            return reject(new ImapConnectionError(openErr));
          }

          imap.search(['UNSEEN'], (searchErr, uids) => {
            if (searchErr) {
              imap.end();
              return reject(new ImapConnectionError(searchErr));
            }

            if (uids.length === 0) {
              imap.end();
              return;
            }

            const fetch = imap.fetch(uids, { bodies: '' });
            const parsePromises: Promise<void>[] = [];

            fetch.on('message', (msg) => {
              const p = new Promise<void>((res, rej) => {
                let raw = '';
                msg.on('body', (stream) => {
                  stream.on('data', (chunk: Buffer) => { raw += chunk.toString('utf8'); });
                  stream.once('end', async () => {
                    try {
                      const parsed = await simpleParser(raw);
                      emails.push({
                        messageId: parsed.messageId ?? null,
                      from: parsed.from?.text ?? 'unknown',
                        subject: parsed.subject ?? '(no subject)',
                        receivedAt: parsed.date ?? new Date(),
                        html: typeof parsed.html === 'string' ? parsed.html : null,
                        text: parsed.text ?? null,
                      });
                      res();
                    } catch (e) {
                      rej(e);
                    }
                  });
                });
              });
              parsePromises.push(p);
            });

            fetch.once('error', (fetchErr) => {
              imap.end();
              reject(new ImapConnectionError(fetchErr));
            });

            fetch.once('end', async () => {
              try {
                await Promise.all(parsePromises);
                imap.setFlags(uids, ['\\Seen'], () => imap.end());
              } catch (e) {
                imap.end();
                reject(e);
              }
            });
          });
        });
      });

      imap.once('error', (err: Error) => reject(new ImapConnectionError(err)));
      imap.once('end', () => resolve(emails));
      imap.connect();
    });
  }
}

import type { RawEmail } from '../value-objects/raw-email';

export interface IEmailSource {
  fetchUnread(): Promise<RawEmail[]>;
}

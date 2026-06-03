export class ImapConnectionError extends Error {
  constructor(cause: unknown) {
    super(`IMAP connection failed: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = 'ImapConnectionError';
  }
}

export class EmbeddingError extends Error {
  constructor(cause: unknown) {
    super(`Embedding generation failed: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = 'EmbeddingError';
  }
}

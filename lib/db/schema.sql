CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE newsletters (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id  TEXT UNIQUE,
  sender      TEXT NOT NULL,
  subject     TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL,
  raw_html    TEXT,
  plain_text  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chunks (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  newsletter_id  UUID REFERENCES newsletters(id) ON DELETE CASCADE,
  content        TEXT NOT NULL,
  chunk_index    INT NOT NULL,
  embedding      vector(768),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON chunks
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

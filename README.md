# NewsletterRAG

A personal knowledge base that automatically ingests newsletters from your inbox, stores them with vector embeddings, and lets you query them in natural language — running 100% locally with no paid API calls.

![Asking a question in the chat and opening the source newsletter](docs/demo.gif)

## How it works

```
INGESTION (background)
──────────────────────────────────────────────────
  Gmail / IMAP inbox
       │
       ▼
  IMAP connector  →  mailparser  →  Text chunker (512 tokens, 64 overlap)
                                          │
                                          ▼
                               Ollama (nomic-embed-text)
                                          │
                                          ▼
                               PostgreSQL + pgvector

QUERY (on demand)
──────────────────────────────────────────────────
  User types a question
       │
       ▼
  Next.js API Route
       │
       ├──▶  Ollama (embed question)
       │              │
       │              ▼
       │     pgvector cosine similarity  →  top-5 chunks
       │
       ▼
  Prompt with context  →  Ollama (llama3.2:3b)  →  streamed response
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend / API | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Database | PostgreSQL 16 + pgvector |
| Embeddings | nomic-embed-text via Ollama |
| LLM | llama3.2:3b via Ollama |
| ORM | Drizzle ORM |
| Email | imap + mailparser |
| Logger | pino |
| Tests | Vitest |

## Prerequisites

- Node.js 24+ (npm 11)
- Docker + Docker Compose
- [Ollama](https://ollama.com) installed and running

## Quick start

**1. Clone and install**
```bash
git clone https://github.com/GabsZero/newsletter-rag.git
cd newsletter-rag
npm install
```

**2. Configure environment**
```bash
cp .env.example .env
```

Edit `.env` with your credentials (both `npm run ingest` and Docker Compose read this file):
```env
DATABASE_URL=postgresql://dev:dev@localhost:5432/newsletter_rag

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_EMBED_MODEL=nomic-embed-text
OLLAMA_CHAT_MODEL=llama3.2:3b

IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=you@gmail.com
IMAP_PASSWORD=your-app-password   # Google App Password, not your regular password
IMAP_TLS=true
IMAP_TLS_REJECT_UNAUTHORIZED=true
IMAP_MAILBOX=INBOX                # mailbox or Gmail label to read from
```

`IMAP_MAILBOX` defaults to `INBOX`. To read only your newsletters, create a Gmail filter that applies a label (e.g. `Newsletter`) and set `IMAP_MAILBOX` to that label's exact name.

> **Gmail note:** Create an App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords). Enable IMAP under Gmail Settings → See all settings → Forwarding and POP/IMAP.

**3. Start the database**
```bash
docker compose up -d
```

**4. Pull Ollama models**
```bash
ollama pull nomic-embed-text   # 274 MB — embeddings
ollama pull llama3.2:3b        # 2.0 GB — chat
```

**5. Ingest your newsletters**
```bash
npm run ingest
```

**6. Start the dev server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start asking questions.

## Usage

### Chat interface

Type any question about content you've ingested. Each response includes the source newsletters it drew from.

### Manual ingestion

```bash
npm run ingest
```

Fetches all unread emails from `IMAP_MAILBOX`, chunks the text, generates embeddings, and stores each newsletter together with its chunks in a single transaction. Emails that were already ingested are skipped: they are matched by `Message-ID` (or by sender, subject and date when the header is missing), so recurring newsletters with a fixed subject are still ingested every week.

### Trigger ingestion via API

```bash
curl -X POST http://localhost:3000/api/ingest
```

Returns `{ "processed": N, "skipped": N, "failed": N, "totalChunks": N }`. A failure on one email (e.g. Ollama unavailable) is logged and counted in `failed` without stopping the rest of the batch.

> **Note:** this endpoint has no authentication. It is meant for local use; protect it before exposing the app to the internet.

## Architecture

The project follows **Clean Architecture** with strict layer separation:

```
lib/
├── domain/          # Entities, interfaces, errors — zero dependencies
├── application/     # Use cases: IngestNewslettersUseCase, ChatUseCase
└── infrastructure/  # DB, IMAP, Ollama, pgvector — implements domain interfaces

app/
├── api/chat/        # Streaming chat endpoint (NDJSON)
├── api/ingest/      # Manual ingest trigger
└── components/      # React chat UI
```

Dependencies always flow inward: infrastructure → application → domain. The LLM and database can be swapped by changing only the infrastructure layer.

## Upgrading an existing database

`lib/db/schema.sql` only runs when the Postgres volume is created. If your database predates the `message_id` column, add it once:

```bash
docker compose exec postgres psql -U dev -d newsletter_rag -c \
  "ALTER TABLE newsletters ADD COLUMN IF NOT EXISTS message_id TEXT UNIQUE;"
```

## Running tests

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

## Production deployment

### Using Docker Compose

```bash
docker compose --profile production up -d
```

The `app` service connects to the same `postgres` container. Ollama still runs on the host — the container reaches it via `host.docker.internal`.

### Migrating to cloud

The architecture was designed to require minimal code changes for cloud hosting:

| Component | Local | Cloud |
|---|---|---|
| PostgreSQL + pgvector | Docker | [Supabase](https://supabase.com) (drop-in) |
| LLM | Ollama (local) | Anthropic / OpenAI (swap base URL) |
| Next.js app | `npm run dev` | [Vercel](https://vercel.com) |
| Ingestion | `npm run ingest` | GitHub Actions cron / Railway |

## Hardware notes

Tested on an **RTX 2060 (6 GB VRAM)**:

| Operation | Model | VRAM | Time |
|---|---|---|---|
| Embedding | nomic-embed-text | ~500 MB | < 100 ms/chunk |
| Vector search | pgvector (CPU) | 0 | < 50 ms |
| Chat response | llama3.2:3b | ~2 GB | 5–10 s |

`llama3.1:8b` (~5 GB) also works but leaves little VRAM headroom on 6 GB cards.

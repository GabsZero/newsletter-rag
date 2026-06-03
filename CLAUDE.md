@AGENTS.md

# Project Instructions

## Stack
- **Language:** TypeScript (strict mode always enabled)
- **Runtime:** Node.js
- **Paradigm:** Object-Oriented + Functional where appropriate

---

## Architecture

Follow **Clean Architecture** with clear separation of layers:

- `domain/` — Entities, value objects, domain errors, repository interfaces. Zero external dependencies.
- `application/` — Use cases / application services. Orchestrates domain, no framework dependencies.
- `infrastructure/` — Implementations of repositories, external services, DB, HTTP clients.
- `presentation/` — Controllers, resolvers, route handlers. Only parses input and delegates to use cases.

Rules:
- Dependencies always point inward (domain ← application ← infrastructure/presentation)
- Never import infrastructure into domain or application layers
- Use Dependency Injection — never instantiate dependencies inside classes
- Define interfaces in `domain/` or `application/`; implement them in `infrastructure/`

---

## SOLID Principles

- **S** — Each class/function has one reason to change
- **O** — Extend behavior via composition, not modifying existing code
- **L** — Subtypes must be substitutable for their base types; avoid overriding behavior unexpectedly
- **I** — Prefer small, focused interfaces over large generic ones
- **D** — Depend on abstractions, not concrete implementations

---

## Clean Code

- Functions do one thing only — if you need "and" to describe it, split it
- Max ~20 lines per function; max ~200 lines per file
- Names are self-documenting: `getUserByEmail`, not `getData`
- No magic numbers or strings — use named constants or enums
- Avoid deep nesting — prefer early returns and guard clauses
- No commented-out code — delete it; use Git for history
- No `any` in TypeScript — type everything explicitly
- Prefer `const` over `let`; never use `var`
- Avoid side effects in pure functions

---

## API Design

### REST
- Resources as nouns, HTTP verbs for actions: `GET /users`, `POST /orders`
- Use proper HTTP status codes: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `500`
- Versioning via URL prefix: `/v1/...`
- Consistent error response shape:
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
  ```
- Paginate list endpoints: `{ data: [], meta: { total, page, limit } }`

### GraphQL (when applicable)
- One query/mutation per use case — no fat resolvers
- Resolve business logic in use cases, not resolvers
- Use DataLoader to avoid N+1 queries
- Validate input with schema types, not inside resolvers
- Return typed errors as union types, not generic error messages

---

## Error Handling

- Create domain-specific error classes extending `Error` (e.g., `UserNotFoundError`, `InvalidEmailError`)
- Never swallow errors silently — always log or rethrow
- Distinguish operational errors (expected, handled) from programmer errors (bugs, crash fast)
- Use `Result<T, E>` pattern or typed throws for use case responses when applicable

---

## General Conventions

- Always `async/await` — no raw `.then()/.catch()` chains
- No `console.log` in production code — use a structured logger (e.g., `pino`, `winston`)
- Environment config via env vars only — never hardcode secrets or URLs
- Keep `index.ts` files as re-export barrels only — no logic inside them
- Prefer small, composable modules over large monolithic files
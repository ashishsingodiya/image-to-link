<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# Project Conventions

## 1. Layers

- **Dependency direction**: `apps/*` -> `@imglink/api` -> `@imglink/services` -> `@imglink/db`, `@imglink/storage`.
- `@imglink/services` owns business rules, input validation and all Drizzle queries. It never imports tRPC, Next.js or anything HTTP-specific.
- `@imglink/api` owns tRPC procedures, login and role checks, API input/output schemas and error mapping.
- `@imglink/shared` holds code that is safe to run anywhere, such as public IDs. It never imports database or server code.

## 2. Database (`packages/db`)

- Each table has its own file in `src/tables/` and is exported from `src/schema.ts`.
- Primary keys are `uuid` with `uuidv7()` as the default. Timestamps use `{ withTimezone: true }`. Column names are converted with `casing: "snake_case"`.
- Use `pnpm db:push` during development only. Never use it on the production database, which gets generated migrations.

## 3. Services (`packages/services`)

- **Structure**:
  - Each domain folder (`src/<domain>/`) has `queries.ts`, `mutations.ts`, `schemas.ts` and `index.ts`. Skip any file the domain doesn't need.
  - Keep domains small. Split a file by workflow only when it becomes hard to follow.
  - `src/index.ts` exports each domain as a namespace (`export * as imageService from "./image"`) plus `ServiceError`. Never export schemas or internal helpers from a domain's `index.ts`.
  - Write plain exported `async` functions, not classes.
- **Inputs**:
  - Accept one object named `payload`, typed with `z.input<typeof ...InputSchema>`.
  - Validate at the top of the function with `await <name>InputSchema.parseAsync(payload)`.
  - Name schemas `<name>InputSchema` and types `<Name>Input`.
- **Outputs**:
  - Select only the columns you need in the query. Never select a whole row.
  - Return the selected result directly. Build a new object only when its shape changes, such as adding a URL.
- **Who a query is for**:
  - Say it in the name: `getPublicImage` (anyone), `getUserImage` (the owner), `getAdminImage` (admins).
  - Public queries only return images that are `ready` and not expired.
  - User queries always filter by `userId`. If the item belongs to someone else, throw `NOT_FOUND`, not `FORBIDDEN`, so we don't reveal that it exists.
  - Admin queries are only called from `adminProcedure`.
- **Transactions**: reusable write helpers take an optional `dbClient: DbClient = db`, so they can run inside `db.transaction(...)`.
- **Errors**: throw `new ServiceError(code, message)` for expected failures.
- **Lists**: accept `{ cursor?, limit? }` and return `{ items, nextCursor }`. `limit` defaults to 20, with a maximum of 100. Order by `id`.

## 4. tRPC API (`packages/api`)

- **Structure**: each domain has `src/router/<domain>/index.ts` and `src/router/<domain>/schemas.ts`.
- **Schemas**:
  - Every procedure defines both `.input(...)` and `.output(...)`. A procedure that takes no input can skip `.input(...)`.
  - Keep API schemas separate from service schemas. API input schemas leave out values the server adds, such as `userId`.
  - When a validation rule changes, update it in both places. If the API accepts something the service rejects, the user gets a server error.
  - Name them `*InputSchema` and `*OutputSchema`. Use Zod 4 validators such as `z.uuid()` and `z.email()`.
- **Handlers**:
  - Unpack `input` and pass each field to the service. Never pass `input` directly.
  - Return the service result directly when it already matches the output schema.
- **Access**:
  - Use `publicProcedure` for anyone, `protectedProcedure` for signed-in users and `adminProcedure` for admins.
  - Take `userId` from the session, never from input.
  - Check ownership in the service.
- **IDs**: only send `publicId` to clients. The internal `id` stays on the server, except as a list cursor.
- **Errors**: never catch `ServiceError` in a router. The middleware in `src/trpc.ts` converts it.

# charlieplan-mcp

MCP (Model Context Protocol) server for Planka integration — enables AI assistants to manage Kanban boards.

## Purpose

Exposes Planka board management as MCP tools so that AI assistants (Claude, etc.) can create and manipulate projects, boards, lists, cards, labels, custom fields, attachments, and task lists. Acts as a typed, validated bridge between the MCP protocol and the Planka REST API.

## Concept

Each MCP tool maps to a Planka entity operation (list/get/create/update/delete). Tools are grouped by entity:

- **Projects** — list/get, create
- **Boards** — get, create (with optional lists), update, delete; board config stored in local DB
- **Lists** — create, update, delete
- **Cards** — list, get, create, update, delete; set labels, set custom field values
- **Card search** — search by text, due date, custom field filters
- **Labels** — create (batch), update, delete
- **Custom field groups** — create (with optional fields), update, delete
- **Custom fields** — create, update, delete
- **Task lists** — create (with optional tasks), update, delete
- **Tasks** — create, update, delete
- **Attachments** — upload file, add link, rename, delete
- **Metadata** — arbitrary JSON stored per-item in local DB (not sent to Planka)

**Board config** (stored locally, not in Planka): optional per-board settings such as `autoAttachChatLinks` — a list of chat providers for which redirect links are auto-attached on card create.

**Redirect links**: when `SERVER_URL` is configured, the server exposes a `/redirect?card_id=...&provider=...` endpoint that bounces to the appropriate chat provider with a pre-filled prompt to restore card context.

## Project Structure

```
mcp-server/
├── src/
│   ├── index-sse.ts          # Entrypoint: HTTP server (StreamableHTTP transport)
│   ├── index-stdio.ts        # Entrypoint: stdio transport (for local Claude Desktop use)
│   ├── app.ts                # Express app: /health, /mcp, /redirect, OAuth routes
│   ├── config.ts             # Env-based configuration with Zod validation
│   ├── constants.ts          # MCP server instructions, chat provider config
│   ├── logger.ts             # Pino logger
│   ├── utils.ts              # getUserKey(), redirect URL builder
│   ├── field-parsers.ts      # Custom field value parsing helpers
│   │
│   ├── mcp/
│   │   ├── server.ts         # McpServer creation and tool registration
│   │   ├── shared-schemas.ts # Shared Zod output types (Card, Board, etc.)
│   │   ├── handler-utils.ts  # getApiClient() helper
│   │   ├── tool-utils.ts     # MCP tool response helpers
│   │   │
│   │   ├── projects/         # *-tools.ts, *-handlers.ts, *-schemas.ts
│   │   ├── boards/
│   │   ├── lists/
│   │   ├── cards/            # includes card-search-tools.ts / card-search-handlers.ts
│   │   ├── labels/
│   │   ├── custom-fields/    # groups + individual fields
│   │   ├── task-lists/       # task lists + tasks
│   │   ├── attachments/
│   │   └── metadata/         # per-item metadata stored in local DB
│   │
│   ├── db/
│   │   ├── db.ts             # Drizzle + postgres.js init
│   │   ├── schema.ts         # Drizzle schema (item_metadata, board_config, oauth_*)
│   │   ├── migrate.ts        # Migration runner
│   │   └── queries.ts        # Typed DB queries
│   │
│   └── oauth/                # OAuth 2.0 authorization server (enabled via SERVER_URL + CODE_SECRET)
│       ├── routes.ts
│       ├── clients.ts
│       ├── code.ts
│       ├── pkce.ts
│       └── authorize-page.ts
```

## Environment Variables

### Required

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `PLANKA_URL` | Planka instance base URL (e.g. `https://planka.example.com`) |

### Optional

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP server port |
| `SERVER_URL` | — | Public URL of this server. Required to enable OAuth and redirect links. Must be set together with `CODE_SECRET`. |
| `CODE_SECRET` | — | 64 hex characters (32 bytes). Used to sign OAuth authorization codes. Required together with `SERVER_URL`. |
| `CODE_TTL_SECONDS` | `300` | OAuth authorization code TTL in seconds |

Generate `CODE_SECRET`:
```bash
openssl rand -hex 32
```

## Development

See the [root README](../README.md) for local dev setup (Docker + Claude Code stdio).

```bash
pnpm typecheck
pnpm test
pnpm build
```

### Running with Docker

```
ghcr.io/ashkuc/charlieplan-mcp/mcp-server:<tag>
```

The container reads all configuration from environment variables (see the table above). Migrations run automatically on startup. No other setup required.

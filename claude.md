# Project Structure

## Overview
Monorepo for Planka (Kanban board) automation via Claude AI and MCP.

## Workspace Structure

### pnpm workspace
Root `pnpm-workspace.yaml` combines two packages:

### Packages

#### `mcp-server/`
**MCP server** — connects to Claude via the Model Context Protocol
- Express HTTP server exposing `/health` and `/mcp` (StreamableHTTP transport)
- Optional OAuth 2.0 endpoints (`/oauth/authorize`, `/oauth/token`, `/oauth/register`, `/.well-known/*`) — enabled when `SERVER_URL` + `CODE_SECRET` env vars are set
- PostgreSQL + Drizzle ORM for persistent storage (metadata, OAuth clients)
- Depends on `planka-api` as a workspace package

**Run:**
```bash
cd mcp-server
pnpm dev   # development mode with tsx
pnpm build && pnpm start  # production
```

#### `planka-api/`
**Generated TypeScript client** for the Planka API
- Generated from `planka-swagger.json` via Orval
- Axios HTTP client, type-safe endpoints
- No Zod runtime validation — types only

**Regenerate:**
```bash
cd planka-api
pnpm generate  # runs orval from orval.config.ts
```

**Generated output:**
- `src/api/endpoints/` — axios clients split by tag
- `src/api/models/` — TypeScript types

### Environment
- `mcp-server/.env` — `DATABASE_URL`, `PLANKA_URL`, optional `SERVER_URL` + `CODE_SECRET` (OAuth)
- `docker-compose.yml` — PostgreSQL + Planka services

### Key files
- `mcp-server/src/mcp/server.ts` — MCP server setup, tool registration
- `mcp-server/src/mcp/<entity>/` — domain-based subdirs, each with `*-tools.ts`, `*-handlers.ts`, `*-schemas.ts`
- `mcp-server/src/constants.ts` — templates, field definitions, `MCP_SERVER_INSTRUCTIONS`
- `mcp-server/src/app.ts` — Express app (HTTP + MCP routes)
- `mcp-server/src/oauth/` — OAuth 2.0 authorization server
- `mcp-server/src/db/` — Drizzle schema, migrations, queries
- `planka-api/planka-swagger.json` — Planka OpenAPI spec (source of truth for codegen)

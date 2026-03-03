# planka-api

Generated TypeScript/axios client for the Planka REST API.

## What's here

This is a thin wrapper around what [Orval](https://orval.dev) generates from Planka's OpenAPI spec (`planka-swagger.json`).

### Directories

| Path | Contents |
|------|----------|
| `src/api/client.ts` | **Hand-written.** `ApiClient` type, `createAxiosInstance()`, `createApiClient()`. This is the custom mutator Orval is configured to use. |
| `src/api/endpoints/` | **Generated.** One file per OpenAPI tag. Each file exports a factory `getXxx(apiClient: ApiClient)` that returns typed endpoint methods. |
| `src/api/models/` | **Generated.** TypeScript types for all request/response shapes. No runtime validation. |
| `planka-swagger.json` | OpenAPI spec copied from Planka's repo. Source of truth for codegen. |
| `orval.config.ts` | Orval configuration. `mode: 'tags-split'`, mutator points to `src/api/client.ts`. |

## Known issue with generated code

Orval with a `mutator` normally imports a singleton from that file and calls it directly. This is inconvenient because `mcp-server` needs a separate `ApiClient` per request (each request carries a different Planka API key).

The workaround: after generation, every endpoint file must be patched to import only the `ApiClient` **type** from `../../client` and receive it as a parameter via the `getXxx(apiClient: ApiClient)` factory pattern. Right now this is done manually — ask an LLM to do a uniform pass over all files in `src/api/endpoints/`.

## Updating to a new Planka version

1. Clone/build the target Planka version and export its OpenAPI spec (the build command is usually `openapi.json` or similar in Planka's package.json).
2. Copy the resulting JSON to `planka-api/planka-swagger.json`.
3. Run codegen:
   ```bash
   cd planka-api
   pnpm generate
   ```
4. Fix the endpoint imports — ask an LLM to update all files in `src/api/endpoints/` so they import `type ApiClient` from `../../client` instead of the default singleton.

PRs for a cleaner codegen setup are welcome.

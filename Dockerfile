FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /app
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

RUN pnpm --filter mcp-server... run build

RUN pnpm deploy --filter=mcp-server --prod /prod/mcp-server

FROM base
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /prod/mcp-server .
EXPOSE 3000
CMD ["node", "dist/index-sse.js"]

/**
 * Logger that writes to stderr to avoid polluting stdio JSON-RPC protocol.
 *
 * In MCP stdio mode, stdout is reserved exclusively for JSON-RPC messages.
 * Any non-JSON output to stdout causes parse errors in MCP clients
 * (VSCode: "Failed to parse message", Claude Desktop: JSON parse errors).
 *
 * All logging goes through stderr, which MCP clients display as server logs.
 */
export const logger = {
    info: (...args: unknown[]) => console.error('[INFO]', ...args),
    warn: (...args: unknown[]) => console.error('[WARN]', ...args),
    error: (...args: unknown[]) => console.error('[ERROR]', ...args),
    debug: (...args: unknown[]) => console.error('[DEBUG]', ...args),
    log: (...args: unknown[]) => console.error(...args),
};

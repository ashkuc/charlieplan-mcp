/**
 * Instructions returned to the model on every MCP connection (initialize response).
 * Use this to encode conventions the model must follow when using these tools.
 */
export const MCP_SERVER_INSTRUCTIONS = `
Planka data placement conventions — follow strictly when deciding where to store data:

Labels — finite enum sets that are visually important to the user. If the number of distinct values exceeds ~7 or the set is not fixed in advance — use a custom field instead.

Custom fields (visible, showOnFrontOfCard=true) — data the user wants to see on the card without opening it, and/or data that needs filtering/search.

Custom fields (hidden, showOnFrontOfCard=false) — data only for search and automation, not interesting to the user visually.

Metadata — unstructured JSON context for the model. By entity: board — board config and rules; card — everything the model needs to work with this specific card; list — practically nothing. Key rule: if data is needed by the model but not by the user in the UI — store it in metadata.

Description — if used for machine parsing, an explicit format convention is required and must be followed consistently. Otherwise leave it for humans to write freely.

Decision rule:
- Need filtering/search → custom field
- Need UI visibility → visible custom field or label
- Model-only context → metadata
- Human-readable notes → description

Context restoration (Open in Claude / Open in ChatGPT links):
When a user opens a chat via a card's redirect link, start by calling card_get to load the card's metadata and fields.
If the card alone does not provide sufficient context, traverse up the hierarchy using available tools:
- board_get → board-level metadata (conventions, goals, global rules for this board)
- project_list → project-level context
Continue upward until you have enough context to resume the task.
`.trim();

export const CHAT_PROVIDER_REDIRECT_URLS: Record<string, string> = {
    claude: 'https://claude.ai/new?q=',
    chatgpt: 'https://chatgpt.com/?prompt=',
};

export const CHAT_PROVIDER_NAMES: Record<string, string> = {
    claude: 'Open in Claude',
    chatgpt: 'Open in ChatGPT',
};

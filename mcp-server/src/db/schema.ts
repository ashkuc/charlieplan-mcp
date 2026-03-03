import { jsonb, pgTable, primaryKey, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const itemsMetadata = pgTable(
    'items_metadata',
    {
        userKey: varchar('user_key', { length: 64 }).notNull(), // apiKey prefix (e.g. "D89VszVs")
        plankaItemType: varchar('planka_item_type', { length: 50 }).notNull(), // "board", "card", "checklist_item"
        plankaItemId: varchar('planka_item_id').notNull(),
        data: text('data').notNull(),
        createdAt: timestamp('created_at').defaultNow(),
        updatedAt: timestamp('updated_at').defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.userKey, table.plankaItemType, table.plankaItemId] })],
);

export const oauthClients = pgTable('oauth_clients', {
    clientId: varchar('client_id').primaryKey(),
    clientSecret: varchar('client_secret', { length: 64 }).notNull(),
    clientName: varchar('client_name', { length: 255 }),
    redirectUris: jsonb('redirect_uris').$type<string[]>().notNull(),
    grantTypes: jsonb('grant_types').$type<string[]>().notNull(),
    responseTypes: jsonb('response_types').$type<string[]>().notNull(),
    tokenEndpointAuthMethod: varchar('token_endpoint_auth_method', { length: 50 }).notNull(),
    registeredAt: timestamp('registered_at').defaultNow().notNull(),
});

export type BoardConfigData = {
    autoAttachChatLinks?: Array<'claude' | 'chatgpt'>;
};

export const boardConfigs = pgTable(
    'board_configs',
    {
        userKey: varchar('user_key', { length: 64 }).notNull(),
        boardId: varchar('board_id').notNull(),
        config: jsonb('config').$type<BoardConfigData>().notNull(),
    },
    (table) => [primaryKey({ columns: [table.userKey, table.boardId] })],
);

export const schema = {
    itemsMetadata,
    oauthClients,
    boardConfigs,
};

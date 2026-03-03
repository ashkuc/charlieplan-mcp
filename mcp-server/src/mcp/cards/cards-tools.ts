import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zCardShort, zList } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import {
    createCard,
    deleteCard,
    getCard,
    listCards,
    setCardCustomFields,
    setCardLabels,
    updateCard,
} from './cards-handlers';
import {
    zCard,
    zCardCustomFieldsSetInput,
    zCardLabelsSetInput,
    zCardListInput,
    zCreateCardInput,
    zDeleteCardInput,
    zGetCardInput,
    zUpdateCardInput,
} from './cards-schemas';

export const addCardTools = (server: McpServer) => {
    server.registerTool(
        'card_list',
        {
            title: 'List cards',
            description: 'Returns all cards in a list.',
            inputSchema: zCardListInput,
            outputSchema: zList(zCardShort),
        },
        (args, extra) => toolCall(extra, (token) => listCards(token, args)),
    );

    server.registerTool(
        'card_get',
        {
            title: 'Get card',
            description: 'Returns a card with its labels, custom field values and stored metadata.',
            inputSchema: zGetCardInput,
            outputSchema: zCard,
        },
        (args, extra) => toolCall(extra, (token) => getCard(token, args)),
    );

    server.registerTool(
        'card_create',
        {
            title: 'Create card',
            description: 'Creates a new card in a list.',
            inputSchema: zCreateCardInput,
            outputSchema: zCard,
        },
        (args, extra) => toolCall(extra, (token) => createCard(token, args)),
    );

    server.registerTool(
        'card_update',
        {
            title: 'Update card',
            description:
                'Updates a card. Accepts any combination of name, description, dueDate, listId and position. ' +
                'Rename and move can be done in a single call. ' +
                'When moving to a different list without specifying position, the card is placed at the end.',
            inputSchema: zUpdateCardInput,
            outputSchema: zCard,
        },
        (args, extra) => toolCall(extra, (token) => updateCard(token, args)),
    );

    server.registerTool(
        'card_delete',
        {
            title: 'Delete card',
            description: 'Permanently deletes a card.',
            inputSchema: zDeleteCardInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteCard(token, args)),
    );

    server.registerTool(
        'card_labels_set',
        {
            title: 'Set card labels',
            description:
                'Replaces all labels on a card with the provided set. ' + 'Pass an empty array to remove all labels.',
            inputSchema: zCardLabelsSetInput,
            outputSchema: zCard,
        },
        (args, extra) => toolCall(extra, (token) => setCardLabels(token, args)),
    );

    server.registerTool(
        'card_custom_fields_set',
        {
            title: 'Set multiple card custom fields',
            description:
                'Sets or clears multiple custom field values on a card in one call. ' +
                'All fields are updated in parallel. Pass null as value to clear a field.',
            inputSchema: zCardCustomFieldsSetInput,
            outputSchema: zCard,
        },
        (args, extra) => toolCall(extra, (token) => setCardCustomFields(token, args)),
    );
};

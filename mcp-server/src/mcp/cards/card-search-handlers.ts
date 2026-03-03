import { getBoards as getBoardsEndpoint } from 'planka-api';
import { getApiClient } from '../handler-utils';
import type { CardSearchResponse, CardSearchResult } from '../shared-schemas';
import type { CardSearchInput } from './cards-schemas';
import { applyFilter } from './field-parsers';

export const searchCards = async (
    apiKey: string,
    { boardId, query, dueDateFrom, dueDateTo, customFieldFilters, offset }: CardSearchInput,
): Promise<CardSearchResponse> => {
    const apiClient = getApiClient(apiKey);

    // Single request — board includes all cards + custom field values
    const { item: board, included } = await getBoardsEndpoint(apiClient).getBoard(boardId);

    const namedLists = included.lists.filter((l) => l.name);
    const listNameMap = new Map(namedLists.map((l) => [l.id, l.name ?? '']));
    const namedListIds = new Set(namedLists.map((l) => l.id));
    const fieldNameMap = new Map(included.customFields.map((f) => [f.id, f.name]));

    // Group custom field values by cardId for O(1) lookup
    const cfvByCard = new Map<string, typeof included.customFieldValues>();
    for (const cfv of included.customFieldValues) {
        if (!cfvByCard.has(cfv.cardId)) cfvByCard.set(cfv.cardId, []);
        cfvByCard.get(cfv.cardId)!.push(cfv);
    }

    const from = dueDateFrom ? new Date(dueDateFrom) : null;
    const to = dueDateTo ? new Date(dueDateTo) : null;

    const warnings: string[] = [];
    const all: CardSearchResult[] = [];

    for (const card of included.cards) {
        // Skip cards in unnamed (system) lists
        if (!namedListIds.has(card.listId)) continue;

        // Text filter (client-side)
        if (query && !card.name.toLowerCase().includes(query.toLowerCase())) continue;

        // dueDate range filter
        if (from || to) {
            if (!card.dueDate) continue;
            const due = new Date(card.dueDate);
            if (from && due < from) continue;
            if (to && due > to) continue;
        }

        // Custom field filters (AND logic)
        let passes = true;
        for (const filter of customFieldFilters ?? []) {
            const cfv = cfvByCard.get(card.id)?.find((c) => c.customFieldId === filter.fieldId);
            if (!cfv) {
                passes = false;
                break;
            }

            const result = applyFilter(cfv.content, filter);
            if (result === 'parse_error') {
                const fieldName = fieldNameMap.get(filter.fieldId) ?? filter.fieldId;
                warnings.push(
                    `Card "${card.name}": field "${fieldName}" value "${cfv.content}" could not be parsed as ${filter.as}`,
                );
                passes = false;
                break;
            }
            if (!result) {
                passes = false;
                break;
            }
        }
        if (!passes) continue;

        all.push({
            id: card.id,
            name: card.name,
            list_id: card.listId,
            list_name: listNameMap.get(card.listId) ?? '',
            board_id: board.id,
            board_name: board.name,
            dueDate: card.dueDate,
        });
    }

    const start = offset ?? 0;
    return { items: all.slice(start, start + 20), total: all.length, warnings };
};

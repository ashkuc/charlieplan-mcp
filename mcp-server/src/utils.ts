import { z } from 'zod';
import { CHAT_PROVIDER_REDIRECT_URLS } from './constants';

export const getUserKey = (apiKey: string): string => apiKey.split('_')[0];

export const zRedirectQuery = z.object({
    card_id: z.string().min(1),
    provider: z.enum(['claude', 'chatgpt']),
    name: z.string().optional(),
});

type BuildChatRedirectUrlParams = { provider: string; cardId: string; cardName?: string };

export const buildChatRedirectUrl = ({ provider, cardId, cardName }: BuildChatRedirectUrlParams): string => {
    const baseUrl = CHAT_PROVIDER_REDIRECT_URLS[provider];
    if (!baseUrl) throw new Error(`Unknown provider: ${provider}`);

    const instruction = `Restore context from Planka card ${cardId}`;
    const truncatedName = cardName && cardName.length > 60 ? `${cardName.slice(0, 60)}…` : cardName;
    const prompt = truncatedName ? `${truncatedName} (${instruction})` : instruction;

    return `${baseUrl}${encodeURIComponent(prompt)}`;
};

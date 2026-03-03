import { z } from 'zod';

export const zLabelColor = z.enum([
    'muddy-grey',
    'autumn-leafs',
    'morning-sky',
    'antique-blue',
    'egg-yellow',
    'desert-sand',
    'dark-granite',
    'fresh-salad',
    'lagoon-blue',
    'midnight-blue',
    'light-orange',
    'pumpkin-orange',
    'light-concrete',
    'sunny-grass',
    'navy-blue',
    'lilac-eyes',
    'apricot-red',
    'orange-peel',
    'silver-glint',
    'bright-moss',
    'deep-ocean',
    'summer-sky',
    'berry-red',
    'light-cocoa',
    'grey-stone',
    'tank-green',
    'coral-green',
    'sugar-plum',
    'pink-tulip',
    'shady-rust',
    'wet-rock',
    'wet-moss',
    'turquoise-sea',
    'lavender-fields',
    'piggy-red',
    'light-mud',
    'gun-metal',
    'modern-green',
    'french-coast',
    'sweet-lilac',
    'red-burgundy',
    'pirate-gold',
]);
export type LabelColor = z.infer<typeof zLabelColor>;

export const zLabelDef = z.object({
    name: z.string(),
    color: zLabelColor,
});

export const zCreateLabelsInput = z.object({
    boardId: z.string(),
    labels: z.array(zLabelDef).min(1),
});
export type CreateLabelsInput = z.infer<typeof zCreateLabelsInput>;

export const zUpdateLabelInput = z
    .object({
        labelId: z.string(),
        name: z.string().optional(),
        color: zLabelColor.optional(),
    })
    .refine(({ name, color }) => name !== undefined || color !== undefined, {
        message: 'At least one of name or color must be provided',
    });
export type UpdateLabelInput = z.infer<typeof zUpdateLabelInput>;

export const zDeleteLabelInput = z.object({
    labelId: z.string(),
});
export type DeleteLabelInput = z.infer<typeof zDeleteLabelInput>;

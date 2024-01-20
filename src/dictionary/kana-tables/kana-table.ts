import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';

/**
 * A table of kanas.
 */
export type KanaTable = Record<KanaToken, string>;

/**
 * A reverse table of kanas.
 */
export type ReverseKanaTable = Record<string, KanaToken>;

/**
 * Reverses a table.
 * @param table A table to reverse.
 * @returns The reversed table.
 */
export function reverseTable<T extends string | number | symbol, U extends string | number | symbol>(
    table: Record<T, U>,
): Record<U, T> {
    return Object.fromEntries(Object.entries(table).map(([x, y]) => [y, x]));
}

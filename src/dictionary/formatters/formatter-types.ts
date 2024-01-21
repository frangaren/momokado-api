import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';

/**
 * Converts from a tokenized string to a string.
 */
export type KanaFormatter = (tokens: KanaToken[]) => string;

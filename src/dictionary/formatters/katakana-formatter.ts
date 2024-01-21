import { KanaFormatter } from '@momokado/dictionary/formatters/formatter-types';
import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';
import { TO_KATAKANA } from '@momokado/dictionary/kana-tables/katakana-tables';

/**
 * Converts a list of tokens to katakana.
 * @param tokens A list of tokens.
 * @returns The list of tokens as katakana.
 */
export const toKatakana: KanaFormatter = (tokens: KanaToken[]): string => {
    return tokens.map(token => TO_KATAKANA[token]).join('');
};

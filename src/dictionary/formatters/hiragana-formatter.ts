import { KanaFormatter } from '@momokado/dictionary/formatters/formatter-types';
import { TO_HIRAGANA } from '@momokado/dictionary/kana-tables/hiragana-tables';
import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';

/**
 * Converts a list of tokens to hiragana.
 * @param tokens A list of tokens.
 * @returns The list of tokens as hiragana.
 */
export const toHiragana: KanaFormatter = (tokens: KanaToken[]): string => {
    return tokens.map(token => TO_HIRAGANA[token]).join('');
};

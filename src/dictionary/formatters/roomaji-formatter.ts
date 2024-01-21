import { KanaFormatter } from '@momokado/dictionary/formatters/formatter-types';
import { CHOUONPU_TOKEN, KanaToken, SOUKON_TOKEN } from '@momokado/dictionary/kana-tables/japanese-token';

/**
 * Converts a list of tokens to roomaji.
 * @param tokens A list of tokens.
 * @returns The list of tokens as roomaji.
 */
export const toRoomaji: KanaFormatter = (tokens: KanaToken[]): string => {
    const syllabes = [];
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i]!;
        const nextToken = tokens[i + 1];
        syllabes.push(tokenToRoomaji(token, nextToken));
    }
    return syllabes.join('');
};

/**
 * Converts a token to its roomaji representation.
 * @param token A token.
 * @param nextToken The token after {@link token}.
 * @returns The roomaji representation for the token.
 */
function tokenToRoomaji(token: KanaToken, nextToken?: KanaToken): string {
    if (token === CHOUONPU_TOKEN) return '-';
    if (token === SOUKON_TOKEN) {
        if (!nextToken) return '';
        if (typeof nextToken !== 'string') return '';
        const start = nextToken[0]!;
        if (start === 'c') return 't';
        return start;
    }
    return token;
}

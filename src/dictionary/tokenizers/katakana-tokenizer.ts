import {
    FROM_KATAKANA,
    KATAKANA_TO_DAKUTEN,
    KATAKANA_TO_HANDAKUTEN,
} from '@momokado/dictionary/kana-tables/katakana-tables';
import { KanaTokenizer } from '@momokado/dictionary/tokenizers/kana-tokenizer';
import { alt, oneOf, string } from 'parsimmon';

/**
 * The list of katakana characters sorted by length.
 */
const listOfKatakana = Object.keys(FROM_KATAKANA);
listOfKatakana.sort((a, b) => b.length - a.length);

/**
 * A parser for the dakuten character.
 */
const dakuten = oneOf('\u3099\u309b');

/**
 * A parser for a katakana character that can have dakuten.
 */
const dakutenableKatakana = oneOf(Object.keys(KATAKANA_TO_DAKUTEN).join(''));

/**
 * A parser for a katakana character plus a dakuten character.
 */
const katakanaCharPlusDakuten = dakutenableKatakana.skip(dakuten).map(char => KATAKANA_TO_DAKUTEN[char]!);

/**
 * A parser for the handakuten character.
 */
const handakuten = oneOf('\u309a\u309c');

/**
 * A parser for a katakana character that can have handakuten.
 */
const handakutenableKatakana = oneOf(Object.keys(KATAKANA_TO_HANDAKUTEN).join(''));

/**
 * A parser for a katakana character plus a handakuten character.
 */
const katakanaCharPlusHandakuten = handakutenableKatakana.skip(handakuten).map(char => KATAKANA_TO_HANDAKUTEN[char]!);

/**
 * A parser for any katakana syllabe without combinable dakuten and handakuten.
 */
const uncombinedKatakana = alt(...listOfKatakana.map(string));

/**
 * A parser for any katakana syllabes.
 */
const word = alt(katakanaCharPlusDakuten, katakanaCharPlusHandakuten, uncombinedKatakana)
    .atLeast(1)
    .map(result =>
        uncombinedKatakana
            .map(syllabe => FROM_KATAKANA[syllabe]!)
            .many()
            .tryParse(result.join('')),
    );

/**
 * The katakana tokenizer.
 */
export const katakanaTokenizer: KanaTokenizer = word;

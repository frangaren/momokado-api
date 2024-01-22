import {
    FROM_HIRAGANA,
    HIRAGANA_TO_DAKUTEN,
    HIRAGANA_TO_HANDAKUTEN,
} from '@momokado/dictionary/kana-tables/hiragana-tables';
import { KanaTokenizer } from '@momokado/dictionary/tokenizers/kana-tokenizer';
import { alt, oneOf, string } from 'parsimmon';

/**
 * The list of hiragana characters sorted by length.
 */
const listOfHiragana = Object.keys(FROM_HIRAGANA);
listOfHiragana.sort((a, b) => b.length - a.length);

/**
 * A parser for the dakuten character.
 */
const dakuten = oneOf('\u3099\u309b');

/**
 * A parser for a hiragana character that can have dakuten.
 */
const dakutenableHiragana = oneOf(Object.keys(HIRAGANA_TO_DAKUTEN).join(''));

/**
 * A parser for a hiragana character plus a dakuten character.
 */
const hiraganaCharPlusDakuten = dakutenableHiragana.skip(dakuten).map(char => HIRAGANA_TO_DAKUTEN[char]!);

/**
 * A parser for the handakuten character.
 */
const handakuten = oneOf('\u309a\u309c');

/**
 * A parser for a hiragana character that can have handakuten.
 */
const handakutenableHiragana = oneOf(Object.keys(HIRAGANA_TO_HANDAKUTEN).join(''));

/**
 * A parser for a hiragana character plus a handakuten character.
 */
const hiraganaCharPlusHandakuten = handakutenableHiragana.skip(handakuten).map(char => HIRAGANA_TO_HANDAKUTEN[char]!);

/**
 * A parser for any hiragana syllabe without combinable dakuten and handakuten.
 */
const uncombinedHiragana = alt(...listOfHiragana.map(string));

/**
 * A parser for any hiragana syllabes.
 */
const word = alt(hiraganaCharPlusDakuten, hiraganaCharPlusHandakuten, uncombinedHiragana)
    .atLeast(1)
    .map(result =>
        uncombinedHiragana
            .map(syllabe => FROM_HIRAGANA[syllabe]!)
            .many()
            .tryParse(result.join('')),
    );

/**
 * The hiragana tokenizer.
 */
export const hiraganaTokenizer: KanaTokenizer = word;

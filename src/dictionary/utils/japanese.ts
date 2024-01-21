/**
 * A regular expression for hiragana characters.
 */
const HIRAGANA_REGEXP = /^[\u3040-\u309f]$/;

/**
 * Checks if a character is hiragana.
 * @param char A character.
 * @returns `true` if character is hiragana, `false` otherwise.
 */
export function isHiragana(char: string): boolean {
    if (char.length !== 1) throw new TypeError('"char" should be a single character');
    return HIRAGANA_REGEXP.test(char);
}

/**
 * A regular expression for katakana characters.
 */
const KATAKANA_REGEXP = /^[\u30a0-\u30ff]$/;

/**
 * Checks if a character is katakana.
 * @param char A character.
 * @returns `true` if character is katakana, `false` otherwise.
 */
export function isKatakana(char: string): boolean {
    if (char.length !== 1) throw new TypeError('"char" should be a single character');
    return KATAKANA_REGEXP.test(char);
}

/**
 * A regular expression for kanji characters.
 */
const KANJI_REGEXP = /^[\u4e00-\u9fff]$/;

/**
 * Checks if a character is a kanji.
 * @param char A character.
 * @returns `true` if character is kanji, `false` otherwise.
 */
export function isKanji(char: string): boolean {
    if (char.length !== 1) throw new TypeError('"char" should be a single character');
    return KANJI_REGEXP.test(char);
}

/**
 * A regular expression for japanese punctuation characters.
 */
const JAPANESE_PUNCTUATION_REGEXP = /^[\u3000-\u303f]$/;

/**
 * Checks if a character is a japanese punctuation character.
 * @param char A character.
 * @returns `true` if it is, `false` otherwise.
 */
export function isJapanesePunctuation(char: string): boolean {
    if (char.length !== 1) throw new TypeError('"char" should be a single character');
    return JAPANESE_PUNCTUATION_REGEXP.test(char);
}

/**
 * Returns a set of kanji from a word.
 * @param word A word.
 * @returns The set of kanji in the word.
 */
export function getKanji(word: string): Set<string> {
    return new Set(word.split('').filter(isKanji));
}

/**
 * Checks if a character is a Japanese character.
 * @param char A character.
 * @returns `true` if it is a Japanese character, `false` if it is not.
 */
export function isJapanese(char: string): boolean {
    return isHiragana(char) || isKanji(char) || isKatakana(char);
}

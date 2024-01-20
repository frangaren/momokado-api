import { CHOUONPU_TOKEN, SOUKON_TOKEN, SyllabeToken } from '@momokado/dictionary/kana-tables/japanese-token';
import { KanaTokenizer } from '@momokado/dictionary/tokenizers/kana-tokenizer';
import { Parser, alt, eof, lookahead, oneOf, seq, string } from 'parsimmon';

/**
 * A parser for any vowel.
 */
const anyVowel = oneOf('aeiou');

/**
 * A parser for any consonant used in Japanese.
 */
const anyConsonant = oneOf('hfkmnrstcwybpgzjdv');

/**
 * The ん kana.
 */
const singleNKana = string('n').notFollowedBy(anyVowel);

/**
 * The parser for っ.
 */
const soukon = oneOf('fkstcbpzjdvlx')
    .chain(consonant => {
        if (consonant === 'c') return alt(lookahead('t'), lookahead('c'));
        if (consonant === 'l' || consonant === 'x') return lookahead(alt(anyConsonant, eof));
        return lookahead(consonant);
    })
    .result(SOUKON_TOKEN);

/**
 * The parser for ー.
 */
const chouonpu = oneOf('-ー').result(CHOUONPU_TOKEN);

/**
 * Makes the parser for a syllabe.
 * @param consonants A parser for the constants or the constants as a string.
 * @param vowels A parser for the vowels or a string with the valid vowels.
 * @returns A parser for a syllabe.
 */
function makeSyllabe(consonants: string | Parser<string>, vowels: string | Parser<string>): Parser<SyllabeToken> {
    const consonantsParser = typeof consonants === 'string' ? string(consonants) : consonants;
    const vowerlsParser = typeof vowels === 'string' ? oneOf(vowels) : vowels;
    return seq(consonantsParser, vowerlsParser).map(result => result.join(''));
}

/**
 * Parser for あ, え, い, お and う.
 */
const vowelKana = anyVowel;

/**
 * Paraser for は, へ, ひ, ほ and ふ.
 */
const hKana = alt(makeSyllabe('h', 'aeio'), string('hu').result('fu'), string('fu'));

/**
 * Parser for か, け, き, こ and く.
 */
const kKana = makeSyllabe('k', anyVowel);

/**
 * Parser for ま, め, み, も and む.
 */
const mKana = makeSyllabe('m', anyVowel);

/**
 * Parser for な, ね, に, の and ぬ.
 */
const nKana = makeSyllabe('n', anyVowel);

/**
 * Parser for ら, れ, り, ろ and る.
 */
const rKana = makeSyllabe('r', anyVowel);

/**
 * Parser for さ, せ, し, そ and す.
 */
const sKana = alt(makeSyllabe('s', 'aeou'), string('si').result('shi'), string('shi'));

/**
 * Parser for た, て, ち, と and つ.
 */
const tKana = alt(
    makeSyllabe('t', 'aeo'),
    string('ti').result('chi'),
    string('chi'),
    string('tu').result('tsu'),
    string('tsu'),
);

/**
 * Parser for わ and を.
 */
const wKana = makeSyllabe('w', 'ao');

/**
 * Parser for や, よ and ゆ.
 */
const yKana = makeSyllabe('y', 'aou');

/**
 * Parser for ば, べ, び, ぼ and ぶ.
 */
const bKana = makeSyllabe('b', anyVowel);

/**
 * Parser for ぱ, ぺ, ぴ, ぽ and ぷ.
 */
const pKana = makeSyllabe('p', anyVowel);

/**
 * Parser for が, げ, ぎ, ご and ぐ.
 */
const gKana = makeSyllabe('g', anyVowel);

/**
 * Parser for ざ, ぜ, じ, ぞ and ず.
 */
const zKana = alt(makeSyllabe('z', 'aeou'), string('zi').result('ji'), string('ji'));

/**
 * Parser for だ, で, ぢ, ど and づ.
 */
const dKana = alt(
    makeSyllabe('d', 'aeo'),
    string('di').result('dji'),
    string('dji'),
    string('du').result('dzu'),
    string('dzu'),
);

/**
 * Parser for ひゃ, ひょ and ひゅ.
 */
const hDigraph = makeSyllabe('hy', 'aou');

/**
 * Parser for きゃ, きょ and きゅ.
 */
const kDigraph = makeSyllabe('ky', 'aou');

/**
 * Parser for みゃ, みょ and みゅ.
 */
const mDigraph = makeSyllabe('my', 'aou');

/**
 * Parser for にゃ, にょ and にゅ.
 */
const nDigraph = makeSyllabe('ny', 'aou');

/**
 * Parser for りゃ, りょ and りゅ.
 */
const rDigraph = makeSyllabe('ry', 'aou');

/**
 * Parser for しゃ, しょ and しゅ.
 */
const sDigraph = alt(
    makeSyllabe('sh', 'aou'),
    makeSyllabe('sy', 'aou').map(result => 'sh' + result.slice(-1)),
    makeSyllabe('shy', 'aou').map(result => 'sh' + result.slice(-1)),
);

/**
 * Parser for ちゃ, ちょ and ちゅ.
 */
const tDigraph = alt(
    makeSyllabe('ch', 'aou'),
    makeSyllabe('ty', 'aou').map(result => 'ch' + result.slice(-1)),
    makeSyllabe('chy', 'aou').map(result => 'ch' + result.slice(-1)),
);

/**
 * Parser for びゃ, びょ and びゅ.
 */
const bDigraph = makeSyllabe('by', 'aou');

/**
 * Parser for ぴゃ, ぴょ and ぴゅ.
 */
const pDigraph = makeSyllabe('py', 'aou');

/**
 * Parser for ぎゃ, ぎょ and ぎゅ.
 */
const gDigraph = makeSyllabe('gy', 'aou');

/**
 * Parser for じゃ, じょ and じゅ.
 */
const zDigraph = alt(
    makeSyllabe('j', 'aou'),
    makeSyllabe('zy', 'aou').map(result => 'j' + result.slice(-1)),
    makeSyllabe('jy', 'aou').map(result => 'j' + result.slice(-1)),
);

/**
 * Parser for ぢゃ, ぢょ and ぢゅ.
 */
const dDigraph = alt(
    makeSyllabe('dj', 'aou'),
    makeSyllabe('dy', 'aou').map(result => 'dj' + result.slice(-1)),
    makeSyllabe('djy', 'aou').map(result => 'dj' + result.slice(-1)),
);

/**
 * Parser for ふぁ, ふぇ, ふぃ and ふぉ.
 */
const fDigraph = makeSyllabe('f', 'aeio');

/**
 * Parser for つぁ, つぇ, つぃ and つぉ.
 */
const tsDigraph = makeSyllabe('ts', 'aeio');

/**
 * Parser for うぇ and うぃ.
 */
const wDigraph = makeSyllabe('w', 'ei');

/**
 * Parser for ヴぁ, ヴぇ, ヴぃ, ヴぉ and ヴ.
 */
const vDigraph = makeSyllabe('v', 'aeiou');

/**
 * Parser for a syllabe (single kana or digraph).
 */
const syllabe = alt(
    vowelKana,
    hKana,
    kKana,
    mKana,
    nKana,
    rKana,
    sKana,
    tKana,
    wKana,
    yKana,
    bKana,
    pKana,
    gKana,
    zKana,
    dKana,
    hDigraph,
    kDigraph,
    mDigraph,
    nDigraph,
    rDigraph,
    sDigraph,
    tDigraph,
    bDigraph,
    pDigraph,
    gDigraph,
    zDigraph,
    dDigraph,
    fDigraph,
    tsDigraph,
    wDigraph,
    vDigraph,
);

/**
 * Parser for a word: ((soukon? syllabe chouonpu?) | ん)+
 */
const word = alt(seq(soukon.atMost(1), syllabe, chouonpu.atMost(1)), singleNKana)
    .atLeast(1)
    .map(result => result.flat(2));

/**
 * The roomaji tokenizer.
 */
export const roomajiTokenizer: KanaTokenizer = word;

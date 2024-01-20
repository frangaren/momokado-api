import { Injectable } from '@nestjs/common';
import P from 'parsimmon';

/**
 * A service that handles Japanese language transformations.
 */
@Injectable()
export class JapaneseService {
    /**
     * Transforms from a romanized value to katakana.
     * @param value The romanized sentence.
     * @returns The sentence pronounciation using hiragana.
     */
    public toKatakana(sentence: string): string {
    }
}

const ROMAJI = P.createLanguage({
    vowel: () => P.oneOf('aeiou'),
    full_consonant:
})

const HANDAKUTEN = {
    h: 'p',
    f: 'p',
};

const KATAKANA = {
    ア: 'a',
    エ: 'e',
    イ: 'i',
    オ: 'o',
    ウ: 'u',
    は: 'ha',
    ヘ: 'he',
    ヒ: 'hi',
    ホ: 'ho',
    フ: ['fu', 'hu'],
    カ: 'ka',
    ケ: 'ke',
    キ: 'ki',
    コ: 'ko',
    ク: 'ku',
    マ: 'ma',
    メ: 'me',
    ミ: 'mi',
    モ: 'mo',
    ム: 'mu',
    ナ: 'na',
    ネ: 'ne',
    ニ: 'ni',
    ノ: 'no',
    ヌ: 'nu',
    ラ: 'ra',
    レ: 're',
    リ: 'ri',
    ロ: 'ro',
    ル: 'ru',
    サ: 'sa',
    セ: 'se',
    シ: ['shi', 'si'],
    ソ: 'so',
    ス: 'su',
    タ: 'ta',
    テ: 'te',
    チ: ['chi', 'ti'],
    ト: 'to',
    ツ: ['tsu', 'tu'],
    ワ: 'wa',
    ヲ: 'wo',
    ヤ: 'ya',
    ヨ: 'yo',
    ユ: 'yu',
    ン: 'n',
    バ
    ベ
    ビ
    ボ
    ブ
    パ
    ペ
    ピ
    ポ
    プ
    ガ
    ゲ
    ギ
    ゴ
    グ
    ザ
    ゼ
    ジ
    ゾ
    ズ
    ダ
    デ
    ヂ
    ド
    ヅ
    ヴ
};

const WITH_DAKUTEN: Record<string, string> = {
    は: 'ば',
    へ: 'べ',
    ひ: 'び',
    ほ: 'ぼ',
    ふ: 'ぶ',
    か: 'が',
    け: 'げ',
    き: 'ぎ',
    こ: 'ご',
    く: 'ぐ',
    さ: 'ざ',
    せ: 'ぜ',
    し: 'じ',
    そ: 'ぞ',
    す: 'ず',
    た: 'だ',
    て: 'で',
    ち: 'ぢ',
    と: 'ど',
    つ: 'づ',
    ハ: 'バ',
    ヘ: 'ベ',
    ヒ: 'ビ',
    ホ: 'ボ',
    フ: 'ブ',
    カ: 'ガ',
    ケ: 'ゲ',
    キ: 'ギ',
    コ: 'ゴ',
    ク: 'グ',
    サ: 'ザ',
    セ: 'ゼ',
    シ: 'ジ',
    ソ: 'ゾ',
    ス: 'ズ',
    タ: 'ダ',
    テ: 'デ',
    チ: 'ヂ',
    ト: 'ド',
    ツ: 'ヅ',
    ウ: 'ヴ',
}

const WITHOUT_DAKUTEN: Record<string, string> = Object.fromEntries(Object.entries(WITH_DAKUTEN).map(([x, y]) => [y, x]))

const ROOMAJI_TO_KATAKANA = P.createLanguage({
    a:
})

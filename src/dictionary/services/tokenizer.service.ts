import { toHiragana } from '@momokado/dictionary/formatters/hiragana-formatter';
import { toKatakana } from '@momokado/dictionary/formatters/katakana-formatter';
import { toRoomaji } from '@momokado/dictionary/formatters/roomaji-formatter';
import { KanaToken } from '@momokado/dictionary/kana-tables/japanese-token';
import { hiraganaTokenizer } from '@momokado/dictionary/tokenizers/hiragana-tokenizer';
import { katakanaTokenizer } from '@momokado/dictionary/tokenizers/katakana-tokenizer';
import { roomajiTokenizer } from '@momokado/dictionary/tokenizers/roomaji-tokenizer';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import kuromoji, { IpadicFeatures, Tokenizer } from 'kuromoji';
import { alt } from 'parsimmon';

/**
 * A service that tokenizes the input.
 */
@Injectable()
export class TokenizerService implements OnModuleInit {
    /**
     * The logger for the {@link TokenizerService}.
     */
    protected readonly logger = new Logger(TokenizerService.name);

    /**
     * The instance of the Japanese sentence tokenizer.
     */
    private sentenceTokenizer!: Tokenizer<IpadicFeatures>;

    public async onModuleInit(): Promise<void> {
        this.sentenceTokenizer = await this.loadSentenceTokenizer();
    }

    /**
     * Loads the Japanese tokenizer.
     * @returns An instance of the Japanese tokenizer
     */
    private loadSentenceTokenizer(): Promise<any> {
        const builder = kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' });
        return new Promise((resolve, reject) => {
            builder.build((error?: Error, tokenizer?: Tokenizer<IpadicFeatures>) => {
                if (error) {
                    this.logger.fatal('Could not load Japanese sentence tokenizer', { error: error });
                    reject(error);
                } else {
                    resolve(tokenizer);
                }
            });
        });
    }

    /**
     * Tokenizes a sentence.
     * @param sentence A sentence.
     * @returns The tokens of the sentence.
     */
    public tokenizeSentence(sentence: string): IpadicFeatures[] {
        return this.sentenceTokenizer.tokenize(sentence);
    }

    /**
     * Tokenizes a word into syllabes.
     * @param word A ro-maji word.
     * @returns The syllabes in the word.
     */
    public tokenizeRoomaji(word: string): KanaToken[] {
        return roomajiTokenizer.tryParse(word);
    }

    /**
     * Tokenizes a word into syllabes.
     * @param word A hiragana word.
     * @returns The syllabes in the word.
     */
    public tokenizeHiragana(word: string): KanaToken[] {
        return hiraganaTokenizer.tryParse(word);
    }

    /**
     * Tokenizes a word into syllabes.
     * @param word A katakana word.
     * @returns The syllabes in the word.
     */
    public tokenizeKatakana(word: string): KanaToken[] {
        return katakanaTokenizer.tryParse(word);
    }

    /**
     * Tokenizes a word into syllabes.
     * @param word A word.
     * @returns The syllabes in the word.
     */
    public tokenizeKana(word: string): KanaToken[] {
        return alt(katakanaTokenizer, hiraganaTokenizer, roomajiTokenizer).tryParse(word);
    }

    /**
     * Formats a list of tokens as a ro-maji string.
     * @param tokens A list of syllabe tokens.
     * @returns The syllabes as a ro-maji string.
     */
    public formatAsRoomaji(tokens: KanaToken[]): string {
        return toRoomaji(tokens);
    }

    /**
     * Formats a list of tokens as a hiragana string.
     * @param tokens A list of syllabe tokens.
     * @returns The syllabes as a hiragana string.
     */
    public formatAsHiragana(tokens: KanaToken[]): string {
        return toHiragana(tokens);
    }

    /**
     * Formats a list of tokens as a katakana string.
     * @param tokens A list of syllabe tokens.
     * @returns The syllabes as a katakana string.
     */
    public formatAsKatakana(tokens: KanaToken[]): string {
        return toKatakana(tokens);
    }
}

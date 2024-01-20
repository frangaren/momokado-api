import { PartOfSpeech } from '@momokado/dictionary/dtos/part-of-speech.dto';
import { SearchMode } from '@momokado/dictionary/dtos/search-mode.dto';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { KanjiService } from '@momokado/dictionary/services/kanji.service';
import { TokenizerService } from '@momokado/dictionary/services/tokenizer.service';
import { WordService } from '@momokado/dictionary/services/word.service';
import { isJapanese, isKanji } from '@momokado/dictionary/utils/japanese';
import { BadRequestException, Injectable } from '@nestjs/common';
import { IpadicFeatures } from 'kuromoji';
import { SearchResult, SearchResultPart } from '../dtos/search-result.dto';

/**
 * The service responsible of searching.
 */
@Injectable()
export class SearchService {
    public constructor(
        private readonly wordService: WordService,
        private readonly kanjiService: KanjiService,
        private readonly tokenizerService: TokenizerService,
    ) {}

    /**
     * Finds words and kanji by some query.
     * @param query The search query.
     * @returns The search results.
     */
    public async search(query: string): Promise<SearchResult> {
        const hasJapaneseCharacters = query.split('').some(char => isJapanese(char));
        if (hasJapaneseCharacters) return this.searchByJapanese(query);
        try {
            return await this.searchByRoomaji(query);
        } catch {
            return await this.searchByMeaning(query);
        }
    }

    /**
     * Finds words and kanji by a Japanese sentence query.
     * @param query A Japanese sentence.
     * @returns The search results for each token on the sentence.
     */
    public async searchByJapanese(query: string): Promise<SearchResult> {
        const tokens = this.tokenizerService.tokenizeSentence(query);
        return {
            mode: SearchMode.JAPANESE,
            parts: await Promise.all(tokens.map(token => this.searchToken(token))),
        };
    }

    /**
     * Finds words and kanji that match a token.
     * @param token A Japanese word token.
     * @returns The search results for that token.
     */
    private searchToken(token: IpadicFeatures): Promise<SearchResultPart> {
        if (token.word_type === 'KNOWN') {
            return this.searchKnownToken(token);
        } else {
            return this.searchUnknownToken(token);
        }
    }

    /**
     * Finds words and kanji that match a known token.
     * @param token A token.
     * @returns The search results for a known token.
     */
    private async searchKnownToken(token: IpadicFeatures): Promise<SearchResultPart> {
        const words = await this.wordService.findByWordAndPronunciation(token.basic_form, token.pronunciation!);

        const hasKanji = token.basic_form.split('').some(isKanji);
        let kanji: Kanji[] = [];
        if (hasKanji) {
            kanji = await this.kanjiService.findInWord(token.basic_form);
        } else if (token.pronunciation) {
            kanji = await this.kanjiService.findByPronunciation(token.pronunciation);
        }

        return {
            token: token.surface_form,
            partOfSpeech: token.pos as PartOfSpeech,
            words,
            kanji,
        };
    }

    /**
     * Finds words and kanji that match an unknown token.
     * @param token A token.
     * @returns The search results for an unknown token.
     */
    private async searchUnknownToken(token: IpadicFeatures): Promise<SearchResultPart> {
        let tokens;
        try {
            tokens = this.tokenizerService.tokenizeKana(token.surface_form);
        } catch {
            return {
                token: token.surface_form,
                partOfSpeech: token.pos as PartOfSpeech,
                words: [],
                kanji: [],
            };
        }
        const pronunciation = this.tokenizerService.formatAsKatakana(tokens);

        const words = await this.wordService.findByPronunciation(pronunciation);
        const kanji = await this.kanjiService.findByPronunciation(pronunciation);

        return {
            token: token.surface_form,
            partOfSpeech: token.pos as PartOfSpeech,
            words: words,
            kanji: kanji,
        };
    }

    /**
     * Finds words and kanji by their meaning.
     * @param query A meaning.
     * @returns The search results for that meaning.
     */
    public async searchByMeaning(query: string): Promise<SearchResult> {
        const words = await this.wordService.findByMeaning(query);
        const kanji = await this.kanjiService.findByMeaning(query);

        return {
            mode: SearchMode.MEANING,
            parts: [{ words, kanji }],
        };
    }

    /**
     * Finds words and kanji by their ro-maji transcription.
     * @param query A ro-maji transcription.
     * @returns The results for that transcription.
     */
    public async searchByRoomaji(query: string): Promise<SearchResult> {
        let tokens;
        try {
            tokens = this.tokenizerService.tokenizeRoomaji(query);
        } catch {
            throw new BadRequestException('the query is not valid ro-maji');
        }
        const pronunciation = this.tokenizerService.formatAsKatakana(tokens);

        const words = await this.wordService.findByPronunciation(pronunciation);
        const kanji = await this.kanjiService.findByPronunciation(pronunciation);

        return {
            mode: SearchMode.ROOMAJI,
            parts: [{ words, kanji }],
        };
    }
}

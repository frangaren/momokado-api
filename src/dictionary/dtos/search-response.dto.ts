import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { PartOfSpeech } from '@momokado/dictionary/dtos/part-of-speech.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { SearchMode } from './search-mode.dto';

/**
 * The response for a search.
 */
export interface SearchResponse {
    /**
     * The search mode.
     */
    mode: Exclude<SearchMode, typeof SearchMode.AUTO>;

    /**
     * The search result token.
     */
    tokens: SearchResponseToken[];
}

/**
 * A search response token.
 */
export interface SearchResponseToken {
    /**
     * The token, if any.
     */
    token?: string;

    /**
     * The part of the speech, if any.
     */
    partOfSpeech?: PartOfSpeech;
    /**
     * The kanji found.
     */
    kanji: KanjiDto[];

    /**
     * The words found.
     */
    words: WordDto[];
}

import { PartOfSpeech } from '@momokado/dictionary/dtos/part-of-speech.dto';
import { Kanji } from '../models/kanji.model';
import { Word } from '../models/word.model';
import { SearchMode } from './search-mode.dto';

/**
 * The result of a search.
 */
export interface SearchResult {
    /**
     * The search mode.
     */
    mode: Exclude<SearchMode, typeof SearchMode.AUTO>;

    /**
     * The search result parts.
     */
    parts: SearchResultPart[];
}

/**
 * A search result token.
 */
export interface SearchResultPart {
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
    kanji: Kanji[];

    /**
     * The words found.
     */
    words: Word[];
}

import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';

/**
 * The response to a retrieve library request.
 */
export interface RetrieveLibraryResponse {
    /**
     * The id of the library.
     */
    id: number;

    /**
     * The words in the library.
     */
    words: WordDto[];

    /**
     * The kanji in the library.
     */
    kanji: KanjiDto[];
}

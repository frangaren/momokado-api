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
    words: RetrieveLibraryResponseWord[];

    /**
     * The kanji in the library.
     */
    kanji: RetrieveLibraryResponseKanji[];
}

/**
 * The representation of a word in the library.
 */
export interface RetrieveLibraryResponseWord {
    /**
     * The id of the word.
     */
    id: number;

    /**
     * The word.
     */
    word: string;

    /**
     * The meanings.
     */
    meanings: string[];
}

/**
 * The representation of a kanji in the library.
 */
export interface RetrieveLibraryResponseKanji {
    /**
     * The id of the kanji.
     */
    id: number;

    /**
     * The kanji.
     */
    kanji: string;
}

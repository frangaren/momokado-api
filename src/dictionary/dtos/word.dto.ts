/**
 * A word.
 */
export interface WordDto {
    /**
     * The id.
     */
    id: number;

    /**
     * The dictionary form of the word.
     */
    word: string;

    /**
     * The reading of the word.
     */
    reading: string;

    /**
     * The meanings of the word.
     */
    meanings: string[];
}

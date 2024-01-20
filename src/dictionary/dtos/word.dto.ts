/**
 * A word.
 */
export interface WordDto {
    /**
     * The id.
     */
    id: number;

    /**
     * The word.
     */
    word: string;

    /**
     * The meanings of the word.
     */
    meanings: string[];
}

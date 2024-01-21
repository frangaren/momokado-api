/**
 * A kanji.
 */
export interface KanjiDto {
    /**
     * The id of the kanji.
     */
    id: number;

    /**
     * The kanji.
     */
    kanji: string;

    /**
     * The readings of the kanji.
     */
    readings: string[];

    /**
     * The meanings of the kanji.
     */
    meanings: string[];
}

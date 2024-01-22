import { Kanji } from '@momokado/dictionary/models/kanji.model';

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

/**
 * Creates a dto from a kanji.
 * @param kanji The kanji.
 * @return The dto for that kanji.
 */
export function toKanjiDto(kanji: Kanji): KanjiDto {
    return {
        id: kanji.id,
        kanji: kanji.kanji,
        readings: kanji.readings.map(reading => reading.reading),
        meanings: kanji.meanings.map(meaning => meaning.meaning),
    };
}

import { Word } from '@momokado/dictionary/models/word.model';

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

/**
 * Creates a dto for a word.
 * @param word The word.
 * @returns A dto for that word.
 */
export function toWordDto(word: Word): WordDto {
    return {
        id: word.id,
        word: word.word,
        reading: word.reading,
        meanings: word.meanings.map(meaning => meaning.meaning),
    };
}

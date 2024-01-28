import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';

/**
 * A question.
 */
export interface Question<T extends ConceptType = ConceptType, U = any> {
    /**
     * The type of question (random or embeddings).
     */
    type: QuestionType;

    /**
     * The type of concept.
     */
    conceptType: T;

    /**
     * The direction of the question.
     */
    direction: QuestionDirection;

    /**
     * The question.
     */
    options: U[];

    /**
     * The answers.
     */
    answer: U;
}

/**
 * A kanji question.
 */
export type KanjiQuestion = Question<ConceptType.KANJI, Kanji>;

/**
 * A word question.
 */
export type WordQuestion = Question<ConceptType.WORD, Word>;

/**
 * The type of question.
 */
export enum QuestionType {
    /**
     * Randomly generated question.
     */
    RANDOM = 'random',

    /**
     * Embedding-based generation question.
     */
    EMBEDDINGS = 'embeddings',
}

/**
 * The question direction.
 */
export enum QuestionDirection {
    /**
     * From Japanese to English.
     */
    DIRECT = 'direct',

    /**
     * From English to Japanese.
     */
    INVERSE = 'inverse',
}

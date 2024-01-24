import { KanjiDto, toKanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto, toWordDto } from '@momokado/dictionary/dtos/word.dto';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { Question, QuestionDirection, QuestionType } from '@momokado/study/models/question';

/**
 * A question DTO.
 */
export interface QuestionDto {
    /**
     * The type of question (random or embeddings).
     */
    type: QuestionType;

    /**
     * The type of concept.
     */
    conceptType: ConceptType;

    /**
     * The direction of the question.
     */
    direction: QuestionDirection;

    /**
     * The question.
     */
    options: (WordDto | KanjiDto)[];

    /**
     * The answers.
     */
    answer: WordDto | KanjiDto;
}

/**
 * A map of concept types to mapping functions for cards.
 */
const CONTENT_MAPPING_FUNCTIONS: Record<ConceptType, (value: any) => any> = {
    [ConceptType.KANJI]: toKanjiDto,
    [ConceptType.WORD]: toWordDto,
};

/**
 * Creates a DTO from a question.
 * @param question A question.
 * @returns The DTO for that question.
 */
export function toQuestionDto(question: Question): QuestionDto {
    const mapFn = CONTENT_MAPPING_FUNCTIONS[question.conceptType];
    return {
        type: question.type,
        conceptType: question.conceptType,
        direction: question.direction,
        options: question.options.map(mapFn),
        answer: mapFn(question.answer),
    };
}

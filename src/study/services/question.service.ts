import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { KanjiService } from '@momokado/dictionary/services/kanji.service';
import { WordService } from '@momokado/dictionary/services/word.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { Question, QuestionDirection, QuestionType } from '@momokado/study/models/question';
import { Inject, Injectable } from '@nestjs/common';

/**
 * The service for questions.
 */
@Injectable()
export class QuestionService {
    public constructor(
        @Inject(IConfig) private readonly config: IConfig,
        private readonly wordService: WordService,
        private readonly kanjiService: KanjiService,
    ) {}

    /**
     * Creates a question for the given concept.
     * @param conceptType The type of concept.
     * @param conceptId The id of the concept.
     * @returns A question.
     */
    public generateQuestion(conceptType: ConceptType, conceptId: number): Promise<Question> {
        switch (conceptType) {
            case ConceptType.KANJI:
                return this.generateKanjiQuestion(conceptId);
            case ConceptType.WORD:
                return this.generateWordQuestion(conceptId);
        }
    }

    /**
     * Generates a question for the given kanji id.
     * @param kanjiId The answer kanji id.
     * @returns A question.
     */
    private async generateKanjiQuestion(kanjiId: number): Promise<Question<ConceptType.KANJI, Kanji>> {
        const answer = await this.kanjiService.get(kanjiId);
        const type = this.getRandomQuestionType();
        const direction = this.getRandomQuestionDirection();
        let options: Kanji[];
        if (type === QuestionType.RANDOM) {
            options = await this.kanjiService.findRandom(this.config.momokado.answerCount, [answer.id]);
        } else {
            if (direction === QuestionDirection.DIRECT) {
                options = await this.kanjiService.findWithSimilarMeaning(this.config.momokado.answerCount, answer);
            } else {
                options = await this.kanjiService.findWithSimilarGlyph(this.config.momokado.answerCount, answer);
            }
        }
        return {
            type,
            direction,
            conceptType: ConceptType.KANJI,
            answer,
            options,
        };
    }

    /**
     * Creates a question for the given answer word.
     * @param wordId The answer word id.
     * @returns A question.
     */
    private async generateWordQuestion(wordId: number): Promise<Question<ConceptType.WORD, Word>> {
        const answer = await this.wordService.get(wordId);
        const type = QuestionType.RANDOM;
        const direction = this.getRandomQuestionDirection();
        const options: Word[] = await this.wordService.findRandom(this.config.momokado.answerCount, [answer.id]);
        return {
            type,
            direction,
            conceptType: ConceptType.WORD,
            answer,
            options,
        };
    }

    /**
     * Generates a random question type.
     * @returns A random question type.
     */
    private getRandomQuestionType(): QuestionType {
        const random = Math.random();
        if (random < 0.5) return QuestionType.EMBEDDINGS;
        else return QuestionType.RANDOM;
    }

    /**
     * Generates a random question direction.
     * @returns A random question direction.
     */
    private getRandomQuestionDirection(): QuestionDirection {
        const random = Math.random();
        if (random < 0.5) return QuestionDirection.DIRECT;
        else return QuestionDirection.INVERSE;
    }
}

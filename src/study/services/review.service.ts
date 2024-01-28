import { Card } from '@momokado/library/models/card';
import { DeckService } from '@momokado/library/services/deck.service';
import { ConceptType, fromCardTypeToConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { Question } from '@momokado/study/models/question';
import { ILearningStateRepository } from '@momokado/study/repositories/learning-state.repository';
import { QuestionService } from '@momokado/study/services/question.service';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The service for reviews.
 */
@Injectable()
export class ReviewService {
    public constructor(
        @Inject(ILearningStateRepository)
        private readonly learningStateRepository: ILearningStateRepository,
        private readonly questionService: QuestionService,
        private readonly deckService: DeckService,
    ) {}

    /**
     * Reviews a concept for a student with a rating.
     * @param studentId The student.
     * @param conceptType The type of concept.
     * @param conceptId The id of the concept.
     * @param rating The rating of the review.
     */
    public async review(
        studentId: number,
        conceptType: ConceptType,
        conceptId: number,
        rating: ReviewRating,
    ): Promise<void> {
        const learningState = await this.learningStateRepository.getByStudentAndConcept(
            studentId,
            conceptType,
            conceptId,
        );
        if (!learningState) {
            throw new BadRequestException(
                `cannot review a non-existent concept (id "${conceptId}" and type "${conceptType}")`,
            );
        }
        learningState.review(rating);
        await this.learningStateRepository.save(learningState);
    }

    /**
     * Rates many reviews.
     * @param studentId The student id.
     * @param ratings The ratings of the session.
     */
    public async reviewMany(
        studentId: number,
        ratings: { conceptType: ConceptType; conceptId: number; rating: ReviewRating }[],
    ): Promise<void> {
        await Promise.all(
            ratings.map(rating => this.review(studentId, rating.conceptType, rating.conceptId, rating.rating)),
        );
    }

    /**
     * Forgets a concept.
     * @param studentId The id of the student.
     * @param conceptType The type of concept.
     * @param conceptId The rating of the review.
     */
    public async forget(studentId: number, conceptType: ConceptType, conceptId: number): Promise<void> {
        const learningState = await this.learningStateRepository.getByStudentAndConcept(
            studentId,
            conceptType,
            conceptId,
        );
        if (!learningState) throw new NotFoundException();

        learningState.forget();
        await this.learningStateRepository.save(learningState);
    }

    /**
     * Finds the due cards in a deck.
     * @param studentId The student id.
     * @param deckId The deck id.
     * @returns The list of due cards.
     */
    public async getDue(studentId: number, deckId: number): Promise<Card[]> {
        const deck = await this.deckService.retrieve(studentId, deckId);
        const dueCards = (
            await Promise.all(
                deck.cards.map(async card => {
                    const learningState = (await this.learningStateRepository.getByStudentAndConcept(
                        studentId,
                        fromCardTypeToConceptType(card.type),
                        card.contentId,
                    ))!;
                    const now = new Date();
                    if (learningState.due <= now) return card;
                    return undefined;
                }),
            )
        ).filter(card => !!card) as Card[];

        return dueCards;
    }

    /**
     * Gets a list of questions to review the due cards.
     * @param studentId The student id.
     * @param deckId The deck id.
     * @returns A list of questions for the due cards.
     */
    public async getDueQuestions(studentId: number, deckId: number): Promise<Question[]> {
        const due = await this.getDue(studentId, deckId);
        const questions = await Promise.all(
            due.map(card =>
                this.questionService.generateQuestion(fromCardTypeToConceptType(card.type), card.contentId),
            ),
        );
        return questions;
    }
}

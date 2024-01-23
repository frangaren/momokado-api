import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { ILearningStateRepository } from '@momokado/study/repositories/learning-state.repository';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The service for reviews.
 */
@Injectable()
export class ReviewService {
    public constructor(
        @Inject(ILearningStateRepository)
        private readonly learningStateRepository: ILearningStateRepository,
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
}

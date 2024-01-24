import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { Model } from 'sequelize-typescript';

/**
 * A learning state.
 */
export interface LearningState extends Model<LearningStateAttributes, LearningStateCreationAttributes> {
    /**
     * The type of concept.
     */
    readonly type: ConceptType;

    /**
     * The id of the learning state.
     */
    id: number;

    /**
     * The id of the student.
     */
    studentId: number;

    /**
     * The id of the subject.
     */
    conceptId: number;

    /**
     * The due date.
     */
    due: Date;

    /**
     * The stability.
     */
    stability: number;

    /**
     * The difficulty.
     */
    difficulty: number;

    /**
     * The elapsed days.
     */
    elapsedDays: number;

    /**
     * The scheduled days.
     */
    scheduledDays: number;

    /**
     * The repetitions.
     */
    repetitions: number;

    /**
     * The repetitions.
     */
    lapses: number;

    /**
     * The state.
     */
    state: number;

    /**
     * The last review date.
     */
    lastReview?: Date;

    /**
     * Reviews the concept.
     * @param reviewRating The review rating of the card.
     */
    review(reviewRating: ReviewRating): void;

    /**
     * Forgets the concept.
     */
    forget(): void;
}

export interface LearningStateAttributes {
    id: number;
    studentId: number;
    conceptId: number;
    due: Date;
    stability: number;
    difficulty: number;
    elapsedDays: number;
    scheduledDays: number;
    repetitions: number;
    lapses: number;
    state: number;
    lastReview?: Date;
}

export interface LearningStateCreationAttributes {
    studentId: number;
    conceptId: number;
}

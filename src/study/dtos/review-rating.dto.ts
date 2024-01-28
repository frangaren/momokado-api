import { Grade, Rating } from 'ts-fsrs';

/**
 * A rating for a review.
 */
export enum ReviewRating {
    /**
     * The response was wrong.
     */
    AGAIN = 'again',

    /**
     * The response was right but took to long.
     */
    HARD = 'hard',

    /**
     * The response was right.
     */
    GOOD = 'good',

    /**
     * The response was right and remembered fast.
     */
    EASY = 'easy',
}

/**
 * Maps from review ratings to grades.
 */
const REVIEW_RATING_TO_GRADE: Record<ReviewRating, Grade> = {
    [ReviewRating.AGAIN]: Rating.Again,
    [ReviewRating.HARD]: Rating.Hard,
    [ReviewRating.GOOD]: Rating.Good,
    [ReviewRating.EASY]: Rating.Easy,
};

/**
 * Converts from a review rating to a grade.
 */
export function convertReviewRatingToGrade(reviewRating: ReviewRating): Grade {
    return REVIEW_RATING_TO_GRADE[reviewRating];
}

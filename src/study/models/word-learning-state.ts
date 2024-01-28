import { Account } from '@momokado/auth/models/account.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating, convertReviewRatingToGrade } from '@momokado/study/dtos/review-rating.dto';
import {
    LearningState,
    LearningStateAttributes,
    LearningStateCreationAttributes,
} from '@momokado/study/models/learning-state';
import { fsrs } from '@momokado/study/util/fsrs';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';
import { Card, createEmptyCard } from 'ts-fsrs';

/**
 * The learning parameters of a word.
 */
@Table({
    underscored: true,
})
export class WordLearningState
    extends Model<WordLearningStateAttributes, WordLearningStateCreationAttributes>
    implements LearningState
{
    public readonly type = ConceptType.WORD;

    /**
     * The id of the learning state.
     */
    public declare id: number;

    /**
     * The id of the student.
     */
    @ForeignKey(() => Account)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare studentId: number;

    /**
     * The id of the word.
     */
    @ForeignKey(() => Word)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare conceptId: number;

    /**
     * The due date.
     */
    @Index('word_learning_states__due__index')
    @Column({
        type: DataType.DATE,
        allowNull: false,
    })
    public declare due: Date;

    /**
     * The stability.
     */
    @Column({
        type: DataType.FLOAT,
        allowNull: false,
    })
    public declare stability: number;

    /**
     * The difficulty.
     */
    @Column({
        type: DataType.FLOAT,
        allowNull: false,
    })
    public declare difficulty: number;

    /**
     * The elapsed days.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare elapsedDays: number;

    /**
     * The scheduled days.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare scheduledDays: number;

    /**
     * The repetitions.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare repetitions: number;

    /**
     * The repetitions.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare lapses: number;

    /**
     * The state.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare state: number;

    /**
     * The last review date.
     */
    @Column({
        type: DataType.DATE,
        allowNull: true,
    })
    public declare lastReview?: Date;

    /**
     * Creates an empty word learning parameters.
     * @param studentId The student id.
     * @param conceptId The concept id.
     * @returns An empty word learning parameters for the specified word.
     */
    public static emptyFor(studentId: number, conceptId: number): WordLearningState {
        const learningState = new WordLearningState({ studentId, conceptId });
        const emptyCard = createEmptyCard();
        learningState.setFromFsrsCard(emptyCard);
        return learningState;
    }

    /**
     * Reviews the card.
     * @param reviewRating The review rating of the card.
     */
    public review(reviewRating: ReviewRating): void {
        const originalCard = this.getToFsrsCard();
        const results = fsrs.repeat(originalCard, new Date());
        const grade = convertReviewRatingToGrade(reviewRating);
        const updatedCard = results[grade].card;
        this.setFromFsrsCard(updatedCard);
    }

    /**
     * Forgets the card.
     */
    public forget(): void {
        const originalCard = this.getToFsrsCard();
        const results = fsrs.forget(originalCard, new Date());
        const updatedCard = results.card;
        this.setFromFsrsCard(updatedCard);
    }

    /**
     * Sets the values of the learning state from a card.
     * @param card A FSRS card.
     */
    private setFromFsrsCard(card: Card): void {
        this.due = card.due;
        this.stability = card.stability;
        this.difficulty = card.difficulty;
        this.elapsedDays = card.elapsed_days;
        this.scheduledDays = card.scheduled_days;
        this.repetitions = card.reps;
        this.lapses = card.lapses;
        this.state = card.state;
        this.lastReview = card.last_review;
    }

    /**
     * Gets the values of the learning state as a card.
     * @returns A FSRS card.
     */
    private getToFsrsCard(): Card {
        return {
            due: this.due,
            stability: this.stability,
            difficulty: this.difficulty,
            elapsed_days: this.elapsedDays,
            scheduled_days: this.scheduledDays,
            reps: this.repetitions,
            lapses: this.lapses,
            state: this.state,
            last_review: this.lastReview,
        };
    }
}

interface WordLearningStateAttributes extends LearningStateAttributes {}

interface WordLearningStateCreationAttributes extends LearningStateCreationAttributes {}

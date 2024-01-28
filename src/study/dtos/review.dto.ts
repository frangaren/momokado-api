import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * A review.
 */
export class ReviewDto {
    /**
     * The type of concept.
     */
    @Expose()
    @IsEnum(ConceptType)
    @IsNotEmpty()
    public conceptType!: ConceptType;

    /**
     * The id of the concept.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public conceptId!: number;

    /**
     * The id of the concept.
     */
    @Expose()
    @IsEnum(ReviewRating)
    @IsNotEmpty()
    public rating!: ReviewRating;
}

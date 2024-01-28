import { ReviewDto } from '@momokado/study/dtos/review.dto';
import { Expose, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, ValidateNested } from 'class-validator';

/**
 * A request to rate the review some concepts.
 */
export class ReviewRatingRequest {
    /**
     * The type of concept.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(1)
    @IsNotEmpty()
    @Type(() => ReviewDto)
    @ValidateNested({ each: true })
    @IsNotEmpty({ each: true })
    public ratings!: ReviewDto[];
}

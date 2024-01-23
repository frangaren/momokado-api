import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { ConceptTypeCollection, fromCollectionToConceptType } from '@momokado/study/dtos/forget-request.dto';
import { ForgetResponse } from '@momokado/study/dtos/forget-response.dto';
import { ReviewRatingRequest } from '@momokado/study/dtos/review-rating-request.dto';
import { ReviewRatingResponse } from '@momokado/study/dtos/review-rating-response.dto';
import { ReviewService } from '@momokado/study/services/review.service';
import { Body, Controller, Delete, NotFoundException, Param, Patch, Req, UseGuards, Version } from '@nestjs/common';
import { Request } from 'express';

/**
 * The reviews controller.
 */
@Controller('study/reviews')
export class ReviewController {
    public constructor(private readonly reviewService: ReviewService) {}

    /**
     * Registers the result of some reviews.
     */
    @UseGuards(AccessGuard)
    @Patch()
    @Version('1')
    public async review(
        @Req() request: Request,
        @Body() requestDto: ReviewRatingRequest,
    ): Promise<ReviewRatingResponse> {
        const account = request.user! as Account;
        await this.reviewService.reviewMany(account.id, requestDto.ratings);
        return {};
    }

    /**
     * Registers the result of some reviews.
     */
    @UseGuards(AccessGuard)
    @Delete('/:collection/:conceptId')
    @Version('1')
    public async forget(
        @Req() request: Request,
        @Param('collection') collection: ConceptTypeCollection,
        @Param('conceptId') conceptId: number,
    ): Promise<ForgetResponse> {
        const account = request.user! as Account;

        if (!Object.values(ConceptTypeCollection).includes(collection)) {
            throw new NotFoundException();
        }

        await this.reviewService.forget(account.id, fromCollectionToConceptType(collection), conceptId);
        return {};
    }
}

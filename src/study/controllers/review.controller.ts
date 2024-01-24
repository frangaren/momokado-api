import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { toCardReadDto } from '@momokado/library/dtos/card.dto';
import { ConceptTypeCollection, fromCollectionToConceptType } from '@momokado/study/dtos/forget-request.dto';
import { ForgetResponse } from '@momokado/study/dtos/forget-response.dto';
import { GetQuestionsResponse } from '@momokado/study/dtos/get-question-response.dto';
import { ListDueResponse } from '@momokado/study/dtos/list-due-response.dto';
import { toQuestionDto } from '@momokado/study/dtos/question.dto';
import { ReviewRatingRequest } from '@momokado/study/dtos/review-rating-request.dto';
import { ReviewRatingResponse } from '@momokado/study/dtos/review-rating-response.dto';
import { ReviewService } from '@momokado/study/services/review.service';
import {
    Body,
    Controller,
    Delete,
    Get,
    NotFoundException,
    Param,
    Patch,
    Req,
    UseGuards,
    Version,
} from '@nestjs/common';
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

    /**
     * List due decks.
     */
    @UseGuards(AccessGuard)
    @Get('/decks/:deckId')
    @Version('1')
    public async listDueInDeck(@Req() request: Request, @Param('deckId') deckId: number): Promise<ListDueResponse> {
        const account = request.user! as Account;

        const dueCards = await this.reviewService.getDue(account.id, deckId);

        return {
            cards: dueCards.map(toCardReadDto),
        };
    }

    /**
     * Gets questions for due cards in the deck.
     */
    @UseGuards(AccessGuard)
    @Get('/decks/:deckId/questions')
    @Version('1')
    public async getQuestions(@Req() request: Request, @Param('deckId') deckId: number): Promise<GetQuestionsResponse> {
        const account = request.user! as Account;

        const questions = await this.reviewService.getDueQuestions(account.id, deckId);

        return {
            questions: questions.map(toQuestionDto),
        };
    }
}

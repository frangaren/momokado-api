import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { CreateDeckRequest } from '@momokado/library/dtos/create-deck-request.dto';
import { UpdateDeckResponse } from '@momokado/library/dtos/create-deck-response.dto';
import { toDeckDto } from '@momokado/library/dtos/deck.dto';
import { DeleteDeckResponse } from '@momokado/library/dtos/delete-deck-response.dto';
import { ListDecksResponse } from '@momokado/library/dtos/list-decks-response.dto';
import { RetrieveDeckResponse } from '@momokado/library/dtos/retrieve-deck-response.dto';
import { UpdateDeckRequest } from '@momokado/library/dtos/update-deck-request.dto';
import { CreateDeckResponse } from '@momokado/library/dtos/update-deck-response.dto';
import { DeckService } from '@momokado/library/services/deck.service';
import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards, Version } from '@nestjs/common';
import { Request } from 'express';

/**
 * The controller for decks.
 */
@Controller('library/decks')
export class DeckController {
    public constructor(private readonly deckService: DeckService) {}

    /**
     * Lists the decks of a user.
     * @param request The Express request.
     * @returns A list of decks.
     */
    @UseGuards(AccessGuard)
    @Get()
    @Version('1')
    public async list(@Req() request: Request): Promise<ListDecksResponse> {
        const account = request.user! as Account;
        const decks = await this.deckService.list(account.id);
        return {
            decks: decks.map(toDeckDto),
        };
    }

    /**
     * Retrieves a deck of an user.
     * @param request The Express request.
     * @param deckId The id of the deck.
     * @returns The deck.
     */
    @UseGuards(AccessGuard)
    @Get(':deckId')
    @Version('1')
    public async retrieve(@Req() request: Request, @Param('deckId') deckId: number): Promise<RetrieveDeckResponse> {
        const account = request.user! as Account;
        const deck = await this.deckService.retrieve(account.id, deckId);
        return toDeckDto(deck);
    }

    /**
     * Creates a deck.
     * @param request The Express request.
     * @param requestDto The creation request.
     * @returns The id of the created deck.
     */
    @UseGuards(AccessGuard)
    @Post()
    @Version('1')
    public async create(@Req() request: Request, @Body() requestDto: CreateDeckRequest): Promise<CreateDeckResponse> {
        const account = request.user! as Account;
        const deck = await this.deckService.create(account.id, requestDto.name, requestDto.cards);
        return {
            id: deck.id,
        };
    }

    /**
     * Updates a deck.
     * @param request The Express request.
     * @param deckId The id of the deck.
     * @param requestDto The update request.
     * @returns The id of the updated deck.
     */
    @UseGuards(AccessGuard)
    @Put(':deckId')
    @Version('1')
    public async update(
        @Req() request: Request,
        @Param('deckId') deckId: number,
        @Body() requestDto: UpdateDeckRequest,
    ): Promise<UpdateDeckResponse> {
        const account = request.user! as Account;
        const deck = await this.deckService.update(account.id, deckId, requestDto.name, requestDto.cards);
        return {
            id: deck.id,
        };
    }

    /**
     * Deeletes a deck.
     * @param request The Express request.
     * @param deckId The id of the deck.
     * @returns Nothing
     */
    @UseGuards(AccessGuard)
    @Delete(':deckId')
    @Version('1')
    public async delete(@Req() request: Request, @Param('deckId') deckId: number): Promise<DeleteDeckResponse> {
        const account = request.user! as Account;
        await this.deckService.delete(account.id, deckId);
        return {};
    }
}

import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { RetrieveLibraryResponse } from '@momokado/library/dtos/retrieve-library-response.dto';
import { UpdateLibraryRequest } from '@momokado/library/dtos/update-library-request.dto';
import { UpdateLibraryResponse } from '@momokado/library/dtos/update-library-response.dto';
import { LibraryService } from '@momokado/library/services/library.service';
import { Body, Controller, ForbiddenException, Get, Param, Put, Req, UseGuards, Version } from '@nestjs/common';
import { Request } from 'express';

/**
 * The controller for libraries.
 */
@Controller('library')
export class LibraryController {
    public constructor(private libraryService: LibraryService) {}

    /**
     * Updates the library specified.
     * @param ownerId The library owner id.
     * @param requestDto The library update request DTO.
     * @param request The Express request.
     * @returns The id of the library updated.
     */
    @UseGuards(AccessGuard)
    @Put('libraries/:ownerId')
    @Version('1')
    public async update(
        @Param('ownerId') ownerId: number,
        @Body() requestDto: UpdateLibraryRequest,
        @Req() request: Request,
    ): Promise<UpdateLibraryResponse> {
        const account = request.user! as Account;

        if (account.id !== ownerId) {
            throw new ForbiddenException();
        }

        const updatedLibrary = await this.libraryService.update(ownerId, requestDto.words, requestDto.kanji);
        return {
            id: updatedLibrary.id,
        };
    }

    /**
     * Retrieves a library.
     * @param id The id of the owner of the library.
     * @param request The Express request.
     * @returns The response to the retrieve request.
     */
    @UseGuards(AccessGuard)
    @Get('libraries/:id')
    @Version('1')
    public async retrieve(@Param('id') id: number, @Req() request: Request): Promise<RetrieveLibraryResponse> {
        const account = request.user! as Account;

        if (account.id !== id) {
            throw new ForbiddenException();
        }

        const library = await this.libraryService.retrieve(id);
        return {
            id: library.id,
            words: library.words.map(libraryWord => ({
                id: libraryWord.word.id,
                word: libraryWord.word.word,
                reading: libraryWord.word.reading,
                meanings: libraryWord.word.meanings.map(meaning => meaning.meaning),
            })),
            kanji: library.kanji.map(libraryKanji => ({
                id: libraryKanji.kanji.id,
                kanji: libraryKanji.kanji.kanji,
                readings: libraryKanji.kanji.readings.map(reading => reading.reading),
                meanings: libraryKanji.kanji.meanings.map(meaning => meaning.meaning),
            })),
        };
    }
}

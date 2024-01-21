import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { AdminGuard } from '@momokado/auth/guards/admin.guard';
import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { AddOrUpdateWordResponse } from '@momokado/dictionary/dtos/add-or-update-word-response.dto';
import { RetrieveWordResponse } from '@momokado/dictionary/dtos/retrieve-word-response.dto';
import { Word } from '@momokado/dictionary/models/word.model';
import { WordService } from '@momokado/dictionary/services/word.service';
import { isPositiveInteger } from '@momokado/framework/util/is-number';
import { Body, Controller, Get, Param, Post, UseGuards, Version } from '@nestjs/common';

/**
 * The controller for words.
 */
@Controller('dictionary/words')
export class WordController {
    public constructor(private wordService: WordService) {}

    /**
     * Adds or updates a word to the dictionary.
     * @param request An add word request.
     * @returns An add word response.
     */
    @UseGuards(AccessGuard, AdminGuard)
    @Post()
    @Version('1')
    public async addOrUpdate(@Body() request: AddOrUpdateWordRequest): Promise<AddOrUpdateWordResponse> {
        const newWord = await this.wordService.addOrUpdate(request.word, request.reading, request.meanings);
        return {
            id: newWord.id,
        };
    }

    /**
     * Retrieves a word from the dictionary.
     * @param idOrWord The id of the word to retrieve or the word.
     * @returns A word
     */
    @Get(':idOrWord')
    @Version('1')
    public async retrieve(@Param('idOrWord') idOrWord: string): Promise<RetrieveWordResponse> {
        let word: Word;
        if (isPositiveInteger(idOrWord)) {
            const id = parseInt(idOrWord);
            word = await this.wordService.get(id);
        } else {
            word = await this.wordService.getByWord(idOrWord);
        }
        return {
            id: word.id,
            word: word.word,
            reading: word.reading,
            meanings: word.meanings.map(meaning => meaning.meaning),
        };
    }
}

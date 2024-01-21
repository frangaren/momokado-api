import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { AdminGuard } from '@momokado/auth/guards/admin.guard';
import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { AddOrUpdateKanjiResponse } from '@momokado/dictionary/dtos/add-or-update-kanji-response.dto';
import { RetrieveKanjiResponse } from '@momokado/dictionary/dtos/retrieve-kanji-response.dto';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { KanjiService } from '@momokado/dictionary/services/kanji.service';
import { isPositiveInteger } from '@momokado/framework/util/is-number';
import { Body, Controller, Get, Param, Post, UseGuards, Version } from '@nestjs/common';

/**
 * The controller for kanji.
 */
@Controller('dictionary/kanji')
export class KanjiController {
    public constructor(private readonly kanjiService: KanjiService) {}

    /**
     * Adds or updates a kanji to the dictionary.
     * @param request An add or update kanji request.
     * @returns An add or update kanji response.
     */
    @UseGuards(AccessGuard, AdminGuard)
    @Post()
    @Version('1')
    public async addOrUpdate(@Body() request: AddOrUpdateKanjiRequest): Promise<AddOrUpdateKanjiResponse> {
        const newKanji = await this.kanjiService.addOrUpdate(request.kanji, request.readings, request.meanings);
        return {
            id: newKanji.id,
        };
    }

    /**
     * Retrieves a kanji from the dictionary.
     * @param idOrKanji The id of the kanji to retrieve or the kanji.
     * @returns A kanji
     */
    @Get(':idOrKanji')
    @Version('1')
    public async retrieve(@Param('idOrKanji') idOrKanji: string): Promise<RetrieveKanjiResponse> {
        let kanji: Kanji;
        if (isPositiveInteger(idOrKanji)) {
            const id = parseInt(idOrKanji);
            kanji = await this.kanjiService.get(id);
        } else {
            kanji = await this.kanjiService.findByKanji(idOrKanji);
        }
        return {
            id: kanji.id,
            kanji: kanji.kanji,
            readings: kanji.readings.map(reading => reading.reading),
            meanings: kanji.meanings.map(meaning => meaning.meaning),
        };
    }
}

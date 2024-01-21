import { SearchMode } from '@momokado/dictionary/dtos/search-mode.dto';
import { SearchRequest, validateSearchRequest } from '@momokado/dictionary/dtos/search-request.dto';
import { SearchResponse } from '@momokado/dictionary/dtos/search-response.dto';
import { SearchResult } from '@momokado/dictionary/dtos/search-result.dto';
import { SearchService } from '@momokado/dictionary/services/search.service';
import { BadRequestException, Controller, Get, Query, Version } from '@nestjs/common';

/**
 * The controller for searches.
 */
@Controller('dictionary')
export class SearchController {
    public constructor(private readonly searchService: SearchService) {}

    /**
     * Searches the dictionary for words and kanji by a query and a mode.
     * @param query The search query.
     * @param mode The search mode.
     * @returns The search results.
     */
    @Get()
    @Version('1')
    public async search(
        @Query('query') query: string,
        @Query('mode') mode: SearchMode = SearchMode.AUTO,
    ): Promise<SearchResponse> {
        let request = new SearchRequest();
        request.query = query;
        request.mode = mode;
        try {
            request = await validateSearchRequest(request);
        } catch (errors) {
            throw new BadRequestException(errors);
        }
        let results: SearchResult;
        switch (request.mode) {
            case SearchMode.AUTO:
                results = await this.searchService.search(request.query);
                break;
            case SearchMode.JAPANESE:
                results = await this.searchService.searchByJapanese(request.query);
                break;
            case SearchMode.MEANING:
                results = await this.searchService.searchByMeaning(request.query);
                break;
            case SearchMode.ROOMAJI:
                results = await this.searchService.searchByRoomaji(request.query);
                break;
        }

        return {
            mode: results.mode,
            parts: results.parts.map(part => ({
                token: part.token,
                partOfSpeech: part.partOfSpeech,
                kanji: part.kanji.map(kanji => ({
                    id: kanji.id,
                    kanji: kanji.kanji,
                    readings: kanji.readings.map(reading => reading.reading),
                    meanings: kanji.meanings.map(meaning => meaning.meaning),
                })),
                words: part.words.map(word => ({
                    id: word.id,
                    word: word.word,
                    reading: word.reading,
                    meanings: word.meanings.map(meaning => meaning.meaning),
                })),
            })),
        };
    }
}

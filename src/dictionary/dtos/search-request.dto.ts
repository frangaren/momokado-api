import { createDtoValidator } from '@momokado/framework/util/dto';
import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { SearchMode } from './search-mode.dto';

/**
 * A request to search words and kanji.
 */
export class SearchRequest {
    /**
     * The query to search.
     */
    @Expose()
    @IsString()
    @MinLength(1)
    @MaxLength(256)
    @IsNotEmpty()
    public query!: string;

    /**
     * The mode of the search.
     */
    @Expose()
    @IsOptional()
    @IsEnum(SearchMode)
    public mode: SearchMode = SearchMode.AUTO;
}

/**
 * A validator for {@link SearchRequest}.
 */
export const validateSearchRequest = createDtoValidator(SearchRequest);

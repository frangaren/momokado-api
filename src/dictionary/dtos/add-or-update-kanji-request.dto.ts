import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Expose, Type } from 'class-transformer';
import {
    ArrayMaxSize,
    ArrayMinSize,
    IsArray,
    IsNotEmpty,
    IsNumber,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

/**
 * A request to add or update a kanji.
 */
export class AddOrUpdateKanjiRequest {
    /**
     * The kanji to add.
     */
    @Expose()
    @IsString()
    @MinLength(1)
    @MaxLength(1)
    @IsNotEmpty()
    public kanji!: string;

    /**
     * The glyph embedding.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(GLYPH_EMBEDDING_SIZE)
    @ArrayMaxSize(GLYPH_EMBEDDING_SIZE)
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber(undefined, { each: true })
    @IsNotEmpty({ each: true })
    public glyphEmbedding!: number[];

    /**
     * The meaning embedding.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(MEANING_EMBEDDING_SIZE)
    @ArrayMaxSize(MEANING_EMBEDDING_SIZE)
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber(undefined, { each: true })
    @IsNotEmpty({ each: true })
    public meaningEmbedding!: number[];

    /**
     * The readings of the kanji.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(1)
    @IsNotEmpty()
    @Type(() => String)
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    public readings!: string[];

    /**
     * The meanings of the kanji.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(1)
    @IsNotEmpty()
    @Type(() => String)
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    public meanings!: string[];
}

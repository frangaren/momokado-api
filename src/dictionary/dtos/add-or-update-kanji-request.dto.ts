import { Expose, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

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

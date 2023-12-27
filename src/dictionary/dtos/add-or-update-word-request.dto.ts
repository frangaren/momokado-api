import { Expose, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * A request to add or update a word.
 */
export class AddOrUpdateWordRequest {
    /**
     * The word to add. It should be written in furigana using the following format:
     *
     *   日(にち)曜(よう)日(び)
     *
     */
    @Expose()
    @IsString()
    @MinLength(1)
    @MaxLength(256)
    @IsNotEmpty()
    public word!: string;

    /**
     * The list of meanings to the word.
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

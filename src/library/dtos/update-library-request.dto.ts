import { Expose, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * A request to update a library.
 */
export class UpdateLibraryRequest {
    /**
     * The ids of the words in the library.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(0)
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber({}, { each: true })
    @IsNotEmpty({ each: true })
    public words!: number[];

    /**
     * The ids of the kanji in the library.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(0)
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber({}, { each: true })
    @IsNotEmpty({ each: true })
    public kanji!: number[];
}

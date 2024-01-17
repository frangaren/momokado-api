import { Expose } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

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
}

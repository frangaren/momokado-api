import { CardWriteDto } from '@momokado/library/dtos/card.dto';
import { Expose, Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

/**
 * A request to update a deck.
 */
export class UpdateDeckRequest {
    /**
     * The name of the deck.
     */
    @Expose()
    @IsString()
    @MinLength(1)
    @MaxLength(256)
    public name!: string;

    /**
     * The cards.
     */
    @Expose()
    @IsArray()
    @ArrayMinSize(0)
    @IsNotEmpty()
    @Type(() => CardWriteDto)
    @ValidateNested({ each: true })
    @IsNotEmpty({ each: true })
    public cards!: CardWriteDto[];
}

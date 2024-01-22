import { KanjiDto, toKanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto, toWordDto } from '@momokado/dictionary/dtos/word.dto';
import { Card } from '@momokado/library/models/card';
import { CardType } from '@momokado/library/models/card-type';
import { Expose } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * A card read dto.
 */
export interface CardReadDto {
    /**
     * The type of card.
     */
    readonly type: CardType;

    /**
     * The content.
     */
    content: WordDto | KanjiDto;
}

/**
 * A card write dto.
 */
export class CardWriteDto {
    /**
     * The type of card.
     */
    @Expose()
    @IsEnum(CardType)
    @IsNotEmpty()
    public type!: CardType;

    /**
     * The id of the content.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public contentId!: number;
}

/**
 * A map of content mapping functions for cards.
 */
const CONTENT_MAPPING_FUNCTIONS: Record<CardType, (value: any) => any> = {
    [CardType.KANJI]: toKanjiDto,
    [CardType.WORD]: toWordDto,
};

/**
 * Creates a DTO from a card.
 * @param card A card.
 * @returns The DTO for that card.
 */
export function toCardReadDto(card: Card): CardReadDto {
    const mapFn = CONTENT_MAPPING_FUNCTIONS[card.type];
    return {
        type: card.type,
        content: mapFn(card.content),
    };
}

import { CardReadDto, toCardReadDto } from '@momokado/library/dtos/card.dto';
import { Deck } from '@momokado/library/models/deck';

/**
 * A deck dto.
 */
export interface DeckDto {
    /**
     * The id of the deck.
     */
    id: number;

    /**
     * The name of the deck.
     */
    name: string;

    /**
     * The cards in the deck.
     */
    cards: CardReadDto[];
}

/**
 * Creates a DTO from a deck.
 * @param deck A deck.
 * @returns The DTO for that deck.
 */
export function toDeckDto(deck: Deck): DeckDto {
    return {
        id: deck.id,
        name: deck.name,
        cards: deck.cards.map(toCardReadDto),
    };
}

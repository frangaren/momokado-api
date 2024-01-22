import { DeckDto } from '@momokado/library/dtos/deck.dto';

/**
 * The response to a list decks request.
 */
export interface ListDecksResponse {
    decks: DeckDto[];
}

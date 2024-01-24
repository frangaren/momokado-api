import { CardReadDto } from '@momokado/library/dtos/card.dto';

/**
 * Response to list due cards.
 */
export interface ListDueResponse {
    /**
     * The list of due cards.
     */
    cards: CardReadDto[];
}

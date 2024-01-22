import { CardType } from '@momokado/library/models/card-type';

/**
 * A reference to a card.
 */
export interface CardReference {
    /**
     * The type of card.
     */
    readonly type: CardType;

    /**
     * The id of the content.
     */
    contentId: number;
}

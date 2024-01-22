import { CardType } from '@momokado/library/models/card-type';
import { Model } from 'sequelize';

/**
 * The interface of a card.
 */
export interface Card<T extends CardType = CardType, U extends Model = Model>
    extends Model<CardAttributes, CardCreationAttributes> {
    /**
     * The type of the card.
     */
    readonly type: T;

    /**
     * The id of the card.
     */
    id: number;

    /**
     * The id of the owner deck.
     */
    deckId: number;

    /**
     * The id of the content.
     */
    contentId: number;

    /**
     * The content of the card.
     */
    content: U;

    /**
     * The order of the card in the deck.
     */
    order: number;
}

export interface CardAttributes {
    id: number;
    deckId: number;
    contentId: number;
    order: number;
}

export interface CardCreationAttributes {
    contentId: number;
    order: number;
}

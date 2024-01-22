import { Account } from '@momokado/auth/models/account.model';
import { CardReference } from '@momokado/library/dtos/card-reference.dto';
import { Card, CardCreationAttributes } from '@momokado/library/models/card';
import { CardType } from '@momokado/library/models/card-type';
import { KanjiCard } from '@momokado/library/models/kanji-card';
import { WordCard } from '@momokado/library/models/word-card';
import { Column, DataType, ForeignKey, HasMany, Index, Model, Table } from 'sequelize-typescript';

/**
 * A deck.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [
            { model: KanjiCard, as: 'kanjiCards' },
            { model: WordCard, as: 'wordCards' },
        ],
    },
})
export class Deck extends Model<DeckAttributes, DeckCreationAttributes> {
    /**
     * The constructors for cards of this deck.
     */
    private static readonly CARD_CONSTRUCTORS: Record<CardType, new (args: CardCreationAttributes) => Card> = {
        [CardType.KANJI]: KanjiCard,
        [CardType.WORD]: WordCard,
    };

    /**
     * Gets the list of cards by their type.
     */
    private static readonly CARD_LISTS: Record<CardType, (deck: Deck) => Card[]> = {
        [CardType.KANJI]: deck => deck.kanjiCards,
        [CardType.WORD]: deck => deck.wordCards,
    };

    /**
     * The id of the card.
     */
    public declare id: number;

    /**
     * The name of the deck.
     */
    @Column({
        type: DataType.STRING(256),
        allowNull: false,
    })
    public declare name: string;

    /**
     * The id of the owner.
     */
    @Index('decks__owner_id__index')
    @ForeignKey(() => Account)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare ownerId: number;

    /**
     * The kanji cards of the deck.
     */
    @HasMany(() => KanjiCard, { onDelete: 'CASCADE' })
    public declare kanjiCards: KanjiCard[];

    /**
     * The word cards of the deck.
     */
    @HasMany(() => WordCard, { onDelete: 'CASCADE' })
    public declare wordCards: WordCard[];

    /**
     * The cards of the deck.
     */
    public get cards(): Card[] {
        const cards = [...this.kanjiCards, ...this.wordCards];
        cards.sort((a, b) => a.order - b.order);
        return cards;
    }

    /**
     * Creates a new deck.
     * @param ownerId The owner of the deck.
     * @param name The name of the deck.
     * @param cards The cards to add.
     * @returns A new deck.
     */
    public static from(ownerId: number, name: string, cards: CardReference[]): Deck {
        const newDeck = new Deck({ ownerId, name });

        newDeck.kanjiCards = [];
        newDeck.wordCards = [];
        for (const [i, cardDto] of cards.entries()) {
            const constructor = newDeck.getCardConstructorFor(cardDto.type);
            const card = new constructor({
                contentId: cardDto.contentId,
                order: i,
            });
            const cardList = newDeck.getCardListFor(card.type);
            cardList.push(card);
        }

        return newDeck;
    }

    /**
     * Sets the name of the deck.
     * @param name The new name of the deck.
     */
    public setName(name: string): void {
        if (name.length <= 0) throw new Error('deck name too short');
        this.name = name;
    }

    public setCards(cards: CardReference[]): void {
        const currentCards = new Map();
        for (const cardType of Object.values(CardType)) {
            const cardList = this.getCardListFor(cardType);
            currentCards.set(cardType, new Map(cardList.map(card => [card.contentId, card])));
            cardList.splice(0);
        }

        for (const [i, card] of cards.entries()) {
            const cardList = this.getCardListFor(card.type);

            const currentCard = currentCards.get(card.type).get(card.contentId);
            if (currentCard) {
                currentCard.order = i;
                cardList.push(currentCard);
                continue;
            }

            const constructor = this.getCardConstructorFor(card.type);
            cardList.push(
                new constructor({
                    contentId: card.contentId,
                    order: i,
                }),
            );
        }
    }

    /**
     * Gets the constructor for a card type.
     * @param type The card type.
     * @returns The constructor for that card type.
     */
    private getCardConstructorFor<T extends CardType>(type: T): new (args: CardCreationAttributes) => Card<T> {
        return Deck.CARD_CONSTRUCTORS[type] as new (args: CardCreationAttributes) => Card<T>;
    }

    /**
     * Gets the list for a card type.
     * @param type The card type.
     * @returns The list for that card type.
     */
    private getCardListFor<T extends CardType>(type: T): Card<T>[] {
        return Deck.CARD_LISTS[type](this) as Card<T>[];
    }
}

interface DeckAttributes {
    id: number;
    ownerId: number;
    name: string;
}

interface DeckCreationAttributes {
    ownerId: number;
    name: string;
}

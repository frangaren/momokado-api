import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Card, CardAttributes, CardCreationAttributes } from '@momokado/library/models/card';
import { CardType } from '@momokado/library/models/card-type';
import { Deck } from '@momokado/library/models/deck';
import { BelongsTo, Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A kanji card.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: Kanji, as: 'content' }],
        order: [['order', 'ASC']],
    },
})
export class KanjiCard
    extends Model<KanjiCardAttributes, KanjiCardCreationAttributes>
    implements Card<CardType.KANJI, Kanji>
{
    /**
     * The type of the card.
     */
    public readonly type = CardType.KANJI;

    /**
     * The id of the card.
     */
    public declare id: number;

    /**
     * The id of the owner deck.
     */
    @Index('kanji_cards__deck_id__index')
    @ForeignKey(() => Deck)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare deckId: number;

    /**
     * The id of the kanji.
     */
    @ForeignKey(() => Kanji)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare contentId: number;

    /**
     * The order of the card in the deck.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare order: number;

    /**
     * The kanji of the card.
     */
    @BelongsTo(() => Kanji)
    public declare content: Kanji;
}

interface KanjiCardAttributes extends CardAttributes {}

interface KanjiCardCreationAttributes extends CardCreationAttributes {}

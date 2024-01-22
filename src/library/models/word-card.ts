import { Word } from '@momokado/dictionary/models/word.model';
import { Card, CardAttributes, CardCreationAttributes } from '@momokado/library/models/card';
import { CardType } from '@momokado/library/models/card-type';
import { Deck } from '@momokado/library/models/deck';
import { BelongsTo, Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A word card.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: Word, as: 'content' }],
        order: [['order', 'ASC']],
    },
})
export class WordCard
    extends Model<WordCardAttributes, WordCardCreationAttributes>
    implements Card<CardType.WORD, Word>
{
    /**
     * The type of the card.
     */
    public readonly type = CardType.WORD;

    /**
     * The id of the card.
     */
    public declare id: number;

    /**
     * The id of the owner deck.
     */
    @Index('word_cards__deck_id__index')
    @ForeignKey(() => Deck)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare deckId: number;

    /**
     * The id of the word.
     */
    @ForeignKey(() => Word)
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
     * The word of the card.
     */
    @BelongsTo(() => Word)
    public declare content: Word;
}

interface WordCardAttributes extends CardAttributes {}

interface WordCardCreationAttributes extends CardCreationAttributes {}

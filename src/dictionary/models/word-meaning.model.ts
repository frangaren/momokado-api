import { Word } from '@momokado/dictionary/models/word.model';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A meaning of a word.
 */
@Table({
    underscored: true,
})
export class WordMeaning extends Model<WordMeaningAttributes, WordMeaningCreationAttributes> {
    /**
     * The id of the meaning.
     */
    public declare id: number;

    /**
     * The id of the word associated.
     */
    @Index('word_meanings__word_id__index')
    @ForeignKey(() => Word)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare wordId: number;

    /**
     * The meaning.
     */
    @Column({
        type: DataType.TEXT,
        allowNull: false,
    })
    public declare meaning: string;
}

interface WordMeaningAttributes {
    id: number;
    wordId: number;
    meaning: string;
}

interface WordMeaningCreationAttributes {
    meaning: string;
}

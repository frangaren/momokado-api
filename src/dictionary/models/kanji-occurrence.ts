import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * An occurrence of a kanji in a word.
 */
@Table({
    underscored: true,
    indexes: [{ fields: ['wordId', 'kanjiId'], unique: true }],
})
export class KanjiOccurrence extends Model<KanjiOccurrenceAttributes, KanjiOccurrenceCreationAttributes> {
    /**
     * The id of the kanji occurrence.
     */
    public declare id: number;

    /**
     * The id of the word.
     */
    @Index('kanji_occurrences__word_id__index')
    @ForeignKey(() => Word)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare wordId: number;

    /**
     * The id of the kanji.
     */
    @Index('kanji_occurrences__kanji_id__index')
    @ForeignKey(() => Kanji)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare kanjiId: number;
}

interface KanjiOccurrenceAttributes {
    id: number;
    wordId: number;
    kanjiId: number;
}

interface KanjiOccurrenceCreationAttributes {
    wordId: number;
    kanjiId: number;
}

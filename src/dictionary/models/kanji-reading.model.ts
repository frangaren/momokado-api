import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A reading of a kanji.
 */
@Table({
    underscored: true,
})
export class KanjiReading extends Model<KanjiReadingAttributes, KanjiReadingCreationAttributes> {
    /**
     * The id of the reading.
     */
    public declare id: number;

    /**
     * The id of the kanji associated.
     */
    @Index('kanji_meanings__kanji_id__index')
    @ForeignKey(() => Kanji)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare kanjiId: number;

    /**
     * The reading.
     */
    @Column({
        type: DataType.TEXT,
        allowNull: false,
    })
    public declare reading: string;
}

interface KanjiReadingAttributes {
    id: number;
    kanjiId: number;
    reading: string;
}

interface KanjiReadingCreationAttributes {
    reading: string;
}

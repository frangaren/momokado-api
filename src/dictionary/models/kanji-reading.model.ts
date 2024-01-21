import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A reading of a kanji.
 */
@Table({
    underscored: true,
    defaultScope: {
        order: [['order', 'ASC']],
    },
})
export class KanjiReading extends Model<KanjiReadingAttributes, KanjiReadingCreationAttributes> {
    /**
     * The id of the reading.
     */
    public declare id: number;

    /**
     * The id of the kanji associated.
     */
    @Index('kanji_readings__kanji_id__index')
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
        type: DataType.STRING(256),
        allowNull: false,
    })
    public declare reading: string;

    /**
     * The order of the maning.
     */
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare order: number;
}

interface KanjiReadingAttributes {
    id: number;
    kanjiId: number;
    reading: string;
    order: number;
}

interface KanjiReadingCreationAttributes {
    reading: string;
    order: number;
}

import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A meaning of a kanji.
 */
@Table({
    underscored: true,
})
export class KanjiMeaning extends Model<KanjiMeaningAttributes, KanjiMeaningCreationAttributes> {
    /**
     * The id of the meaning.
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
     * The meaning.
     */
    @Column({
        type: DataType.TEXT,
        allowNull: false,
    })
    public declare meaning: string;
}

interface KanjiMeaningAttributes {
    id: number;
    kanjiId: number;
    meaning: string;
}

interface KanjiMeaningCreationAttributes {
    meaning: string;
}

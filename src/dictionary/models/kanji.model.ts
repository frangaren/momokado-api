import { Column, DataType, Index, Model, Table } from 'sequelize-typescript';

/**
 * A kanji.
 */
@Table({
    underscored: true,
})
export class Kanji extends Model<KanjiAttributes, KanjiCreationAttributes> {
    /**
     * The id of the kanji.
     */
    public declare id: number;

    /**
     * The kanji.
     */
    @Index('kanjis__kanji__index')
    @Column({
        type: DataType.STRING(256),
        unique: true,
        allowNull: false,
    })
    public declare kanji: string;
}

interface KanjiAttributes {
    id: number;
    kanji: string;
}

interface KanjiCreationAttributes {
    kanji: string;
}

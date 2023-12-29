import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { BelongsTo, Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A kanji in an user's library.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: Kanji, as: 'kanji' }],
    },
    indexes: [
        {
            name: 'library_kanji__owner_id__kanji_id__index',
            unique: true,
            fields: ['owner_id', 'kanji_id'],
        },
    ],
})
export class LibraryKanji extends Model<LibraryKanjiAttributes, LibraryKanjiCreationAttributes> {
    /**
     * The id of the library kanji.
     */
    public declare id: number;

    /**
     * The id of the owner library.
     */
    @Index('library_kanji__owner_id__index')
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare ownerId: number;

    /**
     * The id of the kanji.
     */
    @ForeignKey(() => Kanji)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare kanjiId: number;

    /**
     * The kanji.
     */
    @BelongsTo(() => Kanji)
    public declare kanji: Kanji;
}

interface LibraryKanjiAttributes {
    id: number;
    ownerId: number;
    kanjiId: number;
}

interface LibraryKanjiCreationAttributes {
    kanjiId: number;
}

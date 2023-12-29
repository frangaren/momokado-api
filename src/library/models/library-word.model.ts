import { Word } from '@momokado/dictionary/models/word.model';
import { BelongsTo, Column, DataType, ForeignKey, Index, Model, Table } from 'sequelize-typescript';

/**
 * A word in an user's library.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: Word, as: 'word' }],
    },
    indexes: [
        {
            name: 'library_word__owner_id__word_id__index',
            unique: true,
            fields: ['owner_id', 'word_id'],
        },
    ],
})
export class LibraryWord extends Model<LibraryWordAttributes, LibraryWordCreationAttributes> {
    /**
     * The id of the library word.
     */
    public declare id: number;

    /**
     * The id of the owner library.
     */
    @Index('library_word__owner_id__index')
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare ownerId: number;

    /**
     * The id of the word.
     */
    @ForeignKey(() => Word)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    public declare wordId: number;

    /**
     * The word.
     */
    @BelongsTo(() => Word)
    public declare word: Word;
}

interface LibraryWordAttributes {
    id: number;
    ownerId: number;
    wordId: number;
}

interface LibraryWordCreationAttributes {
    wordId: number;
}

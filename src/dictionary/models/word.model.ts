import { KanjiOccurrence } from '@momokado/dictionary/models/kanji-occurrence';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Meaning } from '@momokado/dictionary/models/meaning.model';
import { BelongsToMany, Column, DataType, HasMany, Index, Model, Table } from 'sequelize-typescript';

/**
 * A word.
 */
@Table({
    underscored: true,
    defaultScope: {
        attributes: {
            exclude: ['document'],
        },
    },
})
export class Word extends Model<WordAttributes, WordCreationAttributes> {
    /**
     * The id of the word.
     */
    public declare id: number;

    /**
     * The word written in furigana using the following format:
     *
     *   日(にち)曜(よう)日(び)
     *
     */
    @Column({
        type: DataType.STRING(256),
        unique: true,
        allowNull: false,
    })
    public declare word: string;

    /**
     * The document used to find the word. It has the following parts:
     *
     *   <kanji word> <hiragana word> <katakana word> <romanji word>
     *   <meaning 1>
     *   <meaning 2>
     *   ...
     *
     */
    @Index('words__document__index')
    @Column({
        type: DataType.TSVECTOR,
        allowNull: false,
    })
    public declare document?: never;

    /**
     * The meanings of the word.
     */
    @HasMany(() => Meaning)
    public declare meanings: Meaning[];

    /**
     * The kanji of the word.
     */
    @BelongsToMany(() => Kanji, () => KanjiOccurrence)
    public declare kanji: Kanji[];
}

interface WordAttributes {
    id: number;
    word: string;
    document: unknown;
}

interface WordCreationAttributes {
    word: string;
    document: unknown;
}

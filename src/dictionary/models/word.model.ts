import { Meaning } from '@momokado/dictionary/models/meaning.model';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';

/**
 * A word.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: Meaning, as: 'meanings' }],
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
     * The meanings of the word.
     */
    @HasMany(() => Meaning)
    public declare meanings: Meaning[];

    /**
     * Creates a word from a string and its meanings.
     * @param word The word string.
     * @param meanings Its meanings.
     * @returns A new word.
     */
    public static from(word: string, meanings: string[]): Word {
        const newWord = new Word({ word });
        newWord.meanings = [];
        for (const meaning of meanings) {
            newWord.meanings.push(new Meaning({ meaning }));
        }
        return newWord;
    }

    /**
     * Sets the manings of a word.
     * @param meanings The new meanings of the word.
     */
    public setMeanings(meanings: string[]): void {
        const currentMeanings = new Map(this.meanings.map(meaning => [meaning.meaning, meaning]));
        this.meanings = [];
        for (const meaning of meanings) {
            const currentMeaning = currentMeanings.get(meaning);
            if (currentMeaning) {
                this.meanings.push(currentMeaning);
                continue;
            }
            this.meanings.push(new Meaning({ meaning }));
        }
    }
}

interface WordAttributes {
    id: number;
    word: string;
}

interface WordCreationAttributes {
    word: string;
}

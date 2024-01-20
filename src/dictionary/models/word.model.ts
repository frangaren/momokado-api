import { WordMeaning } from '@momokado/dictionary/models/word-meaning.model';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';

/**
 * A word.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: WordMeaning, as: 'meanings' }],
    },
})
export class Word extends Model<WordAttributes, WordCreationAttributes> {
    /**
     * The id of the word.
     */
    public declare id: number;

    /**
     * The dictionary form of the word. For example:
     *
     *   日曜日
     *
     */
    @Column({
        type: DataType.STRING(256),
        unique: true,
        allowNull: false,
    })
    public declare word: string;

    /**
     * The reading of the word in katakana. For example:
     *
     *   ニチヨウビ
     *
     */
    @Column({
        type: DataType.STRING(256),
        allowNull: false,
    })
    public declare reading: string;

    /**
     * The meanings of the word.
     */
    @HasMany(() => WordMeaning)
    public declare meanings: WordMeaning[];

    /**
     * Creates a word from its dictionary form, reading and meanings.
     * @param word The dictionary form of the word.
     * @param reading The reading of the word.
     * @param meanings Its meanings.
     * @returns A new word.
     */
    public static from(word: string, reading: string, meanings: string[]): Word {
        const newWord = new Word({ word, reading });
        newWord.meanings = [];
        for (const meaning of meanings) {
            newWord.meanings.push(new WordMeaning({ meaning }));
        }
        return newWord;
    }

    /**
     * Sets the reading of the word.
     * @param reading The reading of the word.
     */
    public setReading(reading: string): void {
        this.reading = reading;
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
            this.meanings.push(new WordMeaning({ meaning }));
        }
    }
}

interface WordAttributes {
    id: number;
    word: string;
    reading: string;
}

interface WordCreationAttributes {
    word: string;
    reading: string;
}

import { WordMeaning } from '@momokado/dictionary/models/word-meaning.model';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';

/**
 * A word.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [{ model: WordMeaning, as: '_meanings' }],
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
    private declare _meanings: WordMeaning[];
    public get meanings(): WordMeaning[] {
        const meanings = this._meanings;
        meanings.sort((a, b) => a.order - b.order);
        return meanings;
    }

    /**
     * Creates a word from its dictionary form, reading and meanings.
     * @param word The dictionary form of the word.
     * @param reading The reading of the word.
     * @param meanings Its meanings.
     * @returns A new word.
     */
    public static from(word: string, reading: string, meanings: string[]): Word {
        const newWord = new Word({ word, reading });
        newWord._meanings = [];
        for (const [i, meaning] of meanings.entries()) {
            newWord._meanings.push(new WordMeaning({ meaning, order: i }));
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
        const currentMeanings = new Map(this._meanings.map(meaning => [meaning.meaning, meaning]));
        this._meanings = [];
        for (const [i, meaning] of meanings.entries()) {
            const currentMeaning = currentMeanings.get(meaning);
            if (currentMeaning) {
                this._meanings.push(currentMeaning);
                continue;
            }
            this._meanings.push(new WordMeaning({ meaning, order: i }));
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

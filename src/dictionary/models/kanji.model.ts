import { KanjiMeaning } from '@momokado/dictionary/models/kanji-meaning.model';
import { KanjiReading } from '@momokado/dictionary/models/kanji-reading.model';
import { Column, DataType, HasMany, Index, Model, Table } from 'sequelize-typescript';

/**
 * A kanji.
 */
@Table({
    underscored: true,
    defaultScope: {
        include: [
            { model: KanjiReading, as: '_readings' },
            { model: KanjiMeaning, as: '_meanings' },
        ],
    },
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

    /**
     * The meanings of the kanji.
     */
    @HasMany(() => KanjiMeaning)
    private declare _meanings: KanjiMeaning[];
    public get meanings(): KanjiMeaning[] {
        const meanings = this._meanings;
        meanings.sort((a, b) => a.order - b.order);
        return meanings;
    }

    /**
     * The readings of the kanji.
     */
    @HasMany(() => KanjiReading)
    private declare _readings: KanjiReading[];
    public get readings(): KanjiReading[] {
        const readings = this._readings;
        readings.sort((a, b) => a.order - b.order);
        return readings;
    }

    /**
     * Creates a kanji from a character, some readings and some meanings.
     * @param kanji A kanji character.
     * @param readings A list of readings.
     * @param meanings A list of meanings.
     * @returns A new kanji entity.
     */
    public static from(kanji: string, readings: string[], meanings: string[]): Kanji {
        const newKanji = new Kanji({ kanji });

        newKanji._readings = [];
        for (const [i, reading] of readings.entries()) {
            newKanji._readings.push(new KanjiReading({ reading, order: i }));
        }

        newKanji._meanings = [];
        for (const [i, meaning] of meanings.entries()) {
            newKanji._meanings.push(new KanjiMeaning({ meaning, order: i }));
        }

        return newKanji;
    }

    /**
     * Sets the meanings of a kanji.
     * @param readings The readings of the kanji.
     */
    public setReadings(readings: string[]): void {
        const currentReadings = new Map(this._readings.map(reading => [reading.reading, reading]));
        this._readings = [];
        for (const [i, reading] of readings.entries()) {
            const currentReading = currentReadings.get(reading);
            if (currentReading) {
                currentReading.order = i;
                this._readings.push(currentReading);
                continue;
            }
            this._readings.push(new KanjiReading({ reading, order: i }));
        }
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
                currentMeaning.order = i;
                this._meanings.push(currentMeaning);
                continue;
            }
            this._meanings.push(new KanjiMeaning({ meaning, order: i }));
        }
    }
}

interface KanjiAttributes {
    id: number;
    kanji: string;
}

interface KanjiCreationAttributes {
    kanji: string;
}

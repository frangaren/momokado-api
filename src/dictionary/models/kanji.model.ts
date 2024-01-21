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
            { model: KanjiReading, as: 'readings' },
            { model: KanjiMeaning, as: 'meanings' },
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
    public declare meanings: KanjiMeaning[];

    /**
     * The readings of the kanji.
     */
    @HasMany(() => KanjiReading)
    public declare readings: KanjiReading[];

    /**
     * Creates a kanji from a character, some readings and some meanings.
     * @param kanji A kanji character.
     * @param readings A list of readings.
     * @param meanings A list of meanings.
     * @returns A new kanji entity.
     */
    public static from(kanji: string, readings: string[], meanings: string[]): Kanji {
        const newKanji = new Kanji({ kanji });
        newKanji.readings = [];
        for (const reading of readings) {
            newKanji.readings.push(new KanjiReading({ reading }));
        }
        newKanji.meanings = [];
        for (const meaning of meanings) {
            newKanji.meanings.push(new KanjiMeaning({ meaning }));
        }
        return newKanji;
    }

    /**
     * Sets the meanings of a kanji.
     * @param readings The readings of the kanji.
     */
    public setReadings(readings: string[]): void {
        const currentReadings = new Map(this.readings.map(reading => [reading.reading, reading]));
        this.readings = [];
        for (const reading of readings) {
            const currentReading = currentReadings.get(reading);
            if (currentReading) {
                this.readings.push(currentReading);
                continue;
            }
            this.readings.push(new KanjiReading({ reading }));
        }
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
            this.meanings.push(new KanjiMeaning({ meaning }));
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

import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { IKanjiRepository } from '@momokado/dictionary/repositories/kanji.repository';
import { TokenizerService } from '@momokado/dictionary/services/tokenizer.service';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The kanji service.
 */
@Injectable()
export class KanjiService {
    public constructor(
        @Inject(IKanjiRepository) private readonly kanjiRepository: IKanjiRepository,
        private readonly tokenizerService: TokenizerService,
    ) {}

    /**
     * Adds a new kanji to the dictionary.
     * @param kanji A kanji character.
     * @param rawReadings The readings of the kanji.
     * @param meanings The meanings of the kanji.
     * @returns A kanji entity.
     */
    public async addOrUpdate(
        kanji: string,
        glyphEmbedding: number[],
        meaningEmbedding: number[],
        rawReadings: string[],
        meanings: string[],
    ): Promise<Kanji> {
        const readings: string[] = [];
        for (const rawReading of rawReadings) {
            try {
                const readingTokens = this.tokenizerService.tokenizeKana(rawReading);
                const reading = this.tokenizerService.formatAsKatakana(readingTokens);
                readings.push(reading);
            } catch (error) {
                throw new BadRequestException(`invalid word reading: "${rawReading}"`, { cause: error });
            }
        }

        const existingKanji = await this.kanjiRepository.findByKanji(kanji);
        if (existingKanji) {
            existingKanji.setReadings(readings);
            existingKanji.setMeanings(meanings);
            await this.kanjiRepository.save(existingKanji);
            return existingKanji;
        }

        const newKanji = Kanji.from(kanji, glyphEmbedding, meaningEmbedding, readings, meanings);
        newKanji.id = await this.kanjiRepository.save(newKanji);

        return newKanji;
    }

    /**
     * Retrieves a kanji by id.
     * @param id The id of the kanji.
     * @returns The kanji with the specified id.
     */
    public async get(id: number): Promise<Kanji> {
        const kanji = await this.kanjiRepository.get(id);
        return kanji;
    }

    /**
     * Retrieves a kanji.
     * @param kanjiText The text of the kanji.
     * @returns The specified kanji.
     */
    public async findByKanji(kanjiText: string): Promise<Kanji> {
        const kanji = await this.kanjiRepository.findByKanji(kanjiText);
        if (!kanji) {
            throw new NotFoundException(`kanji "${kanjiText}" not found`);
        }
        return kanji;
    }

    /**
     * Retrieves the list of kanji in a word.
     * @param word A word.
     * @returns The list of kanji.
     */
    public async findInWord(word: string): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findInWord(word);
        return kanji;
    }

    /**
     * Retrieves the list of kanji by reading.
     * @param reading The reading.
     * @returns The list of kanji.
     */
    public async findByReading(reading: string): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findByReading(reading);
        return kanji;
    }

    /**
     * Retrieves the list of kanji by meaning.
     * @param meaning The meaning.
     * @returns The list of kanji.
     */
    public async findByMeaning(meaning: string): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findByMeaning(meaning);
        return kanji;
    }

    /**
     * Finds random kanjis.
     * @param count The count.
     * @param excluded Exclued kanji ids.
     * @return A random array of kanji.
     */
    public async findRandom(count: number, excluded?: number[]): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findRandom(count, excluded);
        return kanji;
    }

    /**
     * Finds random kanjis by meaning.
     * @param count The count.
     * @param target The target kanji.
     * @returns A random array of similar kanji by meaning.
     */
    public async findWithSimilarMeaning(count: number, target: Kanji): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findRandomWeightedByMeaning(count, target.meaningEmbedding, [
            target.id,
        ]);
        return kanji;
    }

    /**
     * Finds random kanjis by glyph.
     * @param count The count.
     * @param target The target kanji.
     * @returns A random array of similar kanji by glyph.
     */
    public async findWithSimilarGlyph(count: number, target: Kanji): Promise<Kanji[]> {
        const kanji = await this.kanjiRepository.findRandomWeightedByGlyph(count, target.glyphEmbedding, [target.id]);
        return kanji;
    }
}

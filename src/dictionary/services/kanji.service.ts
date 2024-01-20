import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { IKanjiRepository } from '@momokado/dictionary/repositories/kanji.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The kanji service.
 */
@Injectable()
export class KanjiService {
    public constructor(@Inject(IKanjiRepository) private readonly kanjiRepository: IKanjiRepository) {}

    /**
     * Adds a new kanji to the dictionary.
     * @param kanji A kanji character.
     * @returns A kanji entity.
     */
    public async addOrUpdate(kanji: string): Promise<Kanji> {
        const existingKanji = await this.kanjiRepository.findByKanji(kanji);
        if (existingKanji) {
            return existingKanji;
        }

        const newKanji = Kanji.from(kanji);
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
    public findInWord(_word: string): Promise<Kanji[]> {
        throw new Error('TODO');
    }

    /**
     * Retrieves the list of kanji by pronunciation.
     * @param pronunciation The pronunciation.
     * @returns The list of kanji.
     */
    public findByPronunciation(_pronunciation: string): Promise<Kanji[]> {
        throw new Error('TODO');
    }

    /**
     * Retrieves the list of kanji by meaning.
     * @param meaning The meaning.
     * @returns The list of kanji.
     */
    public findByMeaning(_meaning: string): Promise<Kanji[]> {
        throw new Error('TODO');
    }
}

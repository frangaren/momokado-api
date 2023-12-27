import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { IKanjiRepository } from '@momokado/dictionary/repositories/kanji.repository';
import { Inject, Injectable } from '@nestjs/common';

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
    public async add(kanji: string): Promise<Kanji> {
        const existingKanji = await this.kanjiRepository.findByKanji(kanji);
        if (existingKanji) {
            return existingKanji;
        }

        const newKanji = Kanji.from(kanji);
        newKanji.id = await this.kanjiRepository.save(newKanji);

        return newKanji;
    }
}

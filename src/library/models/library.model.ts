import { LibraryKanji } from '@momokado/library/models/library-kanji.model';
import { LibraryWord } from '@momokado/library/models/library-word.model';

/**
 * The library of an user.
 */
export class Library {
    /**
     * The id of the library (which is the same as the owner account).
     */
    public id!: number;

    /**
     * The words in the library.
     */
    public words!: LibraryWord[];

    /**
     * The kanji in the library.
     */
    public kanji!: LibraryKanji[];

    /**
     * Sets the words in the library.
     * @param words The list of words.
     */
    public setWords(words: number[]): void {
        words = Array.from(new Set(words));
        const currentWords = new Map(this.words.map(word => [word.wordId, word]));
        this.words = [];
        for (const word of words) {
            const currentWord = currentWords.get(word);
            if (currentWord) {
                this.words.push(currentWord);
                continue;
            }
            this.words.push(new LibraryWord({ wordId: word }));
        }
    }

    /**
     * Sets the kanji in the library.
     * @param kanjis The list of kanji.
     */
    public setKanji(kanjis: number[]): void {
        kanjis = Array.from(new Set(kanjis));
        const currentKanjis = new Map(this.kanji.map(kanji => [kanji.kanjiId, kanji]));
        this.kanji = [];
        for (const kanji of kanjis) {
            const currentKanji = currentKanjis.get(kanji);
            if (currentKanji) {
                this.kanji.push(currentKanji);
                continue;
            }
            this.kanji.push(new LibraryKanji({ kanjiId: kanji }));
        }
    }
}

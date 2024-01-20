import { Word } from '@momokado/dictionary/models/word.model';
import { IWordRepository } from '@momokado/dictionary/repositories/word.repository';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The service for words.
 */
@Injectable()
export class WordService {
    public constructor(@Inject(IWordRepository) private readonly wordRepository: IWordRepository) {}

    /**
     * Adds a new word to the dictionary if it does not exist, or updates it if it exsits.
     * @param word The word to create.
     * @param meanings The meanings of the word.
     * @returns The newly created/updated word.
     */
    public async addOrUpdate(word: string, meanings: string[]): Promise<Word> {
        const existingWord = await this.wordRepository.findByWord(word);
        if (existingWord) {
            existingWord.setMeanings(meanings);
            await this.wordRepository.save(existingWord);
            return existingWord;
        }

        const newWord = Word.from(word, meanings);
        newWord.id = await this.wordRepository.save(newWord);

        return newWord;
    }

    /**
     * Retrieves a word by id.
     * @param id The id of the word.
     * @returns A word with the specified id.
     */
    public async get(id: number): Promise<Word> {
        const word = await this.wordRepository.get(id);
        return word;
    }

    /**
     * Retrieves a word by its dictionary form.
     * @param wordText The word.
     * @returns The word specified.
     */
    public async findByWord(wordText: string): Promise<Word> {
        const word = await this.wordRepository.findByWord(wordText);
        if (!word) {
            throw new NotFoundException(`word "${wordText}" not found`);
        }
        return word;
    }

    /**
     * Retrieves a list of words by its dictionary form and the closests match by pronunciation.
     * @param wordText The word.
     * @param pronunciation The pronunciation.
     * @returns A list of words.
     */
    public findByWordAndPronunciation(_wordText: string, _pronunciation: string): Promise<Word[]> {
        throw Error('TODO');
    }

    /**
     * Retrieves a list of words by pronunciation.
     * @param pronunciation The pronunciation.
     * @returns A list of words.
     */
    public findByPronunciation(_pronunciation: string): Promise<Word[]> {
        throw Error('TODO');
    }

    /**
     * Retrieves a list of words by meaning.
     * @param meaning The meaning.
     * @returns A list of words.
     */
    public findByMeaning(_meaning: string): Promise<Word[]> {
        throw Error('TODO');
    }
}

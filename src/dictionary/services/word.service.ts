import { Word } from '@momokado/dictionary/models/word.model';
import { IWordRepository } from '@momokado/dictionary/repositories/word.repository';
import { TokenizerService } from '@momokado/dictionary/services/tokenizer.service';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

/**
 * The service for words.
 */
@Injectable()
export class WordService {
    public constructor(
        @Inject(IWordRepository) private readonly wordRepository: IWordRepository,
        private readonly tokenizerService: TokenizerService,
    ) {}

    /**
     * Adds a new word to the dictionary if it does not exist, or updates it if it exsits.
     * @param word The dictionary form of the word.
     * @param rawReading The reading of the word.
     * @param meanings The meanings of the word.
     * @returns The newly created/updated word.
     */
    public async addOrUpdate(word: string, rawReading: string, meanings: string[]): Promise<Word> {
        let reading: string;
        try {
            const readingTokens = this.tokenizerService.tokenizeKana(rawReading);
            reading = this.tokenizerService.formatAsKatakana(readingTokens);
        } catch (error) {
            throw new BadRequestException(`invalid word reading: "${rawReading}"`, { cause: error });
        }

        const existingWord = await this.wordRepository.getByWord(word);
        if (existingWord) {
            existingWord.setReading(reading);
            existingWord.setMeanings(meanings);
            await this.wordRepository.save(existingWord);
            return existingWord;
        }

        const newWord = Word.from(word, reading, meanings);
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
     * Retrieves a list of words by its dictionary form.
     * @param dictionaryForm The word written in dictionary form.
     * @returns The words specified.
     */
    public async getByWord(dictionaryForm: string): Promise<Word> {
        const word = await this.wordRepository.getByWord(dictionaryForm);
        if (!word) {
            throw new NotFoundException(`word "${dictionaryForm}" not found`);
        }
        return word;
    }

    /**
     * Retrieves a list of words by its dictionary form and the closests match by reading.
     * @param dictionaryForm The dictionary form of the word.
     * @param reading The reading.
     * @returns A list of words.
     */
    public async findByWordAndReading(dictionaryForm: string, reading: string): Promise<Word[]> {
        const words = await this.wordRepository.findByWordAndReading(dictionaryForm, reading);
        return words;
    }

    /**
     * Retrieves a list of words by reading.
     * @param reading The reading.
     * @returns A list of words.
     */
    public async findByReading(reading: string): Promise<Word[]> {
        const words = await this.wordRepository.findByReading(reading);
        return words;
    }

    /**
     * Retrieves a list of words by meaning.
     * @param meaning The meaning.
     * @returns A list of words.
     */
    public async findByMeaning(meaning: string): Promise<Word[]> {
        const words = await this.wordRepository.findByMeaning(meaning);
        return words;
    }

    /**
     * Finds random words.
     * @param count The count.
     * @param excluded Exclued word ids.
     * @return A random array of words.
     */
    public async findRandom(count: number, excluded?: number[]): Promise<Word[]> {
        const words = await this.wordRepository.findRandom(count, excluded);
        return words;
    }
}

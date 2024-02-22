import { WordMeaning } from '@momokado/dictionary/models/word-meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { Injectable } from '@nestjs/common';
import { Op, col, fn, literal, where } from 'sequelize';

/**
 * Maximum number of word retrieved.
 */
const WORD_LIMIT = 100;

/**
 * The interface for a repository for words.
 */
export interface IWordRepository extends IRepository<Word> {
    /**
     * Gets a word.
     * @param word The dictionary form of the word to find.
     * @param options The repository options.
     * @return The word if a match is found, null otherwise.
     */
    getByWord(word: string, options?: IRepositoryOptions): Promise<Word | null>;

    /**
     * Finds a list of words.
     * @param word The dictionary form (or part of) of the word to find.
     * @param options The repository options.
     * @return The word if a match is found, null otherwise.
     */
    findByWord(word: string, options?: IRepositoryOptions): Promise<Word[]>;

    /**
     * Finds words by its reading.
     * @param reading The reading of the words to find.
     * @param options The repository options.
     * @return The words that match.
     */
    findByReading(reading: string, options?: IRepositoryOptions): Promise<Word[]>;

    /**
     * Finds words by its dictionary form and reading.
     * @param word The dictionary form of the words to find.
     * @param reading The reading of the words to find.
     * @param options The repository options.
     * @return The words that match.
     */
    findByWordAndReading(word: string, reading: string, options?: IRepositoryOptions): Promise<Word[]>;

    /**
     * Finds words by its meaning.
     * @param meaning The meaning of the words to find.
     * @param options The repository options.
     * @return The words that match.
     */
    findByMeaning(meaning: string, options?: IRepositoryOptions): Promise<Word[]>;

    /**
     * Finds random words.
     * @param count The number of words to find.
     * @param excluded A list of excluded kanji.
     * @param options The repository options.
     * @return A list of random words.
     */
    findRandom(count: number, excluded?: number[], options?: IRepositoryOptions): Promise<Word[]>;
}

export const IWordRepository = Symbol('IWordRepository');

/**
 * The implementation for a repository for words.
 */
@Injectable()
export class WordRepository extends AbstractRepository<Word> implements IWordRepository {
    public async findByWord(word: string, options?: IRepositoryOptions): Promise<Word[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findAll({
            where: {
                word: {
                    [Op.like]: fn('CONCAT', '%', word, '%'),
                },
            },
            order: [[fn('LENGTH', col('word')), 'ASC']],
            limit: WORD_LIMIT,
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findByReading(reading: string, options?: IRepositoryOptions): Promise<Word[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findAll({
            where: {
                reading: {
                    [Op.like]: fn('CONCAT', '%', reading, '%'),
                },
            },
            order: [[fn('LENGTH', col('reading')), 'ASC']],
            limit: WORD_LIMIT,
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findByWordAndReading(word: string, reading: string, options?: IRepositoryOptions): Promise<Word[]> {
        const wordEntities = await this.findByWord(word, options);
        const readingEntities = await this.findByReading(reading, options);
        const idsInEntities = new Set();
        const entities = [];
        for (const word of wordEntities) {
            if (idsInEntities.has(word.id)) continue;
            entities.push(word);
            idsInEntities.add(word.id);
        }
        for (const word of readingEntities) {
            if (idsInEntities.has(word.id)) continue;
            entities.push(word);
            idsInEntities.add(word.id);
        }
        entities.sort((a, b) => a.reading.length - b.reading.length);
        return entities.slice(0, WORD_LIMIT);
    }

    public async findByMeaning(meaning: string, options?: IRepositoryOptions): Promise<Word[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findAll({
            where: where(
                fn('plainto_tsquery', meaning),
                Op.match,
                literal(
                    'ANY (SELECT to_tsvector("meanings_filter"."meaning") FROM "word_meanings" AS "meanings_filter" WHERE "Word"."id" = "meanings_filter"."word_id")',
                ),
            ),
            limit: WORD_LIMIT,
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findRandom(count: number, excluded: number[] = [], options?: IRepositoryOptions): Promise<Word[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findAll({
            where: {
                id: {
                    [Op.notIn]: excluded,
                },
            },
            limit: count,
            order: fn('RANDOM'),
            ...sequelizeOptions,
        });
        return entity;
    }

    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<Word> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findByPk(id, sequelizeOptions);
        if (!entity) {
            throw new EntityNotFoundError('word', id);
        }
        return entity;
    }

    public async getByWord(word: string, options?: IRepositoryOptions): Promise<Word | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findOne({
            where: { word },
            ...sequelizeOptions,
        });
        return entity;
    }

    public override async save(entity: Word, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const savedEntity = await entity.save(sequelizeOptions);
        await this.saveMeanings(savedEntity, entity.meanings, options);
        return savedEntity.id;
    }

    /**
     * Saves the meanings of the word to the database.
     * @param entity The entity to save.
     * @param meanings The meanings to save.
     * @param options The sequelize options.
     */
    private async saveMeanings(
        entity: Word,
        meanings: WordMeaning[],
        options?: IRepositoryOptions | undefined,
    ): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldMeanings = await WordMeaning.findAll({ where: { wordId: entity.id }, ...sequelizeOptions });
        const meaningsDiff = diffArraySet(oldMeanings, meanings, meaning => meaning.meaning);
        await handleDiff(meaningsDiff, {
            async onAdded(meaning) {
                meaning.wordId = entity.id;
                await meaning.save(sequelizeOptions);
            },
            async onRemoved(meaning) {
                await meaning.destroy(sequelizeOptions);
            },
        });
    }
}

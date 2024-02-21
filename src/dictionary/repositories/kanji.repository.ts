import { KanjiMeaning } from '@momokado/dictionary/models/kanji-meaning.model';
import { KanjiReading } from '@momokado/dictionary/models/kanji-reading.model';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { Injectable } from '@nestjs/common';
import { Op, cast, fn, literal, where } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Literal } from 'sequelize/types/utils';

/**
 * The interface of a repository for kanji.
 */
export interface IKanjiRepository extends IRepository<Kanji> {
    /**
     * Finds a kanji.
     * @param kanji The kanji.
     * @param options The repository options.
     * @returns The kanji or null if not found.
     */
    findByKanji(kanji: string, options?: IRepositoryOptions): Promise<Kanji | null>;

    /**
     * Finds the kanjis in a word.
     * @param word A word.
     * @param options The repository options.
     * @returns The kanjis in the word.
     */
    findInWord(word: string, options?: IRepositoryOptions): Promise<Kanji[]>;

    /**
     * Finds kanji by its reading.
     * @param reading The reading of the kanji to find.
     * @param options The repository options.
     * @return The kanji that match.
     */
    findByReading(reading: string, options?: IRepositoryOptions): Promise<Kanji[]>;

    /**
     * Finds kanji by its meaning.
     * @param meaning The meaning of the kanji to find.
     * @param options The repository options.
     * @return The kanji that match.
     */
    findByMeaning(meaning: string, options?: IRepositoryOptions): Promise<Kanji[]>;

    /**
     * Finds random kanji.
     * @param count The number of kanji to find.
     * @param excluded A list of excluded kanji ids.
     * @param options The repository options.
     * @return A list of random kanji.
     */
    findRandom(count: number, excluded?: number[], options?: IRepositoryOptions): Promise<Kanji[]>;

    /**
     * Finds random kanji weighted by their closeness to some meaning embedding.
     * @param count The number of kanji to find.
     * @param embedding The embedding of the meaning.
     * @param excluded A list of excluded kanji ids.
     * @param options The repository options.
     * @return A list of randomly selected kanji
     */
    findRandomWeightedByMeaning(
        count: number,
        embedding: number[],
        excluded?: number[],
        options?: IRepositoryOptions,
    ): Promise<Kanji[]>;

    /**
     * Finds random kanji weighted by their closeness to some glyph embedding.
     * @param count The number of kanji to find.
     * @param embedding The embedding of the glyph.
     * @param excluded A list of excluded kanji ids.
     * @param options The repository options.
     * @return A list of randomly selected kanji
     */
    findRandomWeightedByGlyph(
        count: number,
        embedding: number[],
        excluded?: number[],
        options?: IRepositoryOptions,
    ): Promise<Kanji[]>;
}

export const IKanjiRepository = Symbol('IKanjiRepository');

/**
 * The implementation of a repository for kanji.
 */
@Injectable()
export class KanjiRepository extends AbstractRepository<Kanji> implements IKanjiRepository {
    public constructor(private readonly sequelize: Sequelize) {
        super();
    }

    public async findByKanji(kanji: string, options?: IRepositoryOptions | undefined): Promise<Kanji | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findOne({
            where: { kanji },
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findInWord(word: string, options?: IRepositoryOptions | undefined): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entities = await Kanji.findAll({
            where: {
                kanji: {
                    [Op.in]: word.split(''),
                },
            },
            ...sequelizeOptions,
        });
        return entities;
    }

    public async findByReading(reading: string, options?: IRepositoryOptions | undefined): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findAll({
            where: where(
                cast(reading, 'VARCHAR'),
                Op.in,
                literal(
                    '(SELECT "readings_filter"."reading" FROM "kanji_readings" AS "readings_filter" WHERE "Kanji"."id" = "readings_filter"."kanji_id")',
                ),
            ),
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findByMeaning(meaning: string, options?: IRepositoryOptions): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findAll({
            where: where(
                fn('plainto_tsquery', meaning),
                Op.match,
                literal(
                    'ANY (SELECT to_tsvector("meanings_filter"."meaning") FROM "kanji_meanings" AS "meanings_filter" WHERE "Kanji"."id" = "meanings_filter"."kanji_id")',
                ),
            ),
            ...sequelizeOptions,
        });
        return entity;
    }

    public async findRandom(count: number, excluded: number[] = [], options?: IRepositoryOptions): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findAll({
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

    public async findRandomWeightedByMeaning(
        count: number,
        embedding: number[],
        excluded?: number[],
        options?: IRepositoryOptions,
    ): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        let entities = await Kanji.unscoped().findAll({
            where: {
                id: {
                    [Op.notIn]: excluded,
                },
            },
            limit: count,
            order: this.embeddingWeightedPriority('"Kanji"."meaning_embedding"', embedding),
            ...sequelizeOptions,
        });
        entities = await Promise.all(entities.map(async entity => (await Kanji.findByPk(entity.id))!));
        return entities;
    }

    public async findRandomWeightedByGlyph(
        count: number,
        embedding: number[],
        excluded?: number[],
        options?: IRepositoryOptions,
    ): Promise<Kanji[]> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        let entities = await Kanji.unscoped().findAll({
            where: {
                id: {
                    [Op.notIn]: excluded,
                },
            },
            limit: count,
            order: this.embeddingWeightedPriority('"Kanji"."glyph_embedding"', embedding),
            subQuery: false,
            ...sequelizeOptions,
        });
        entities = await Promise.all(entities.map(async entity => (await Kanji.findByPk(entity.id))!));
        return entities;
    }

    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<Kanji> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findByPk(id, sequelizeOptions);
        if (!entity) {
            throw new EntityNotFoundError('kanji', id);
        }
        return entity;
    }

    public override async save(entity: Kanji, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const savedEntity = await entity.save(sequelizeOptions);
        await this.saveReadings(savedEntity, entity.readings, options);
        await this.saveMeanings(savedEntity, entity.meanings, options);
        return savedEntity.id;
    }

    /**
     * Saves the readings of the word to the database.
     * @param entity The entity to save.
     * @param readings The readings to save.
     * @param options The sequelize options.
     */
    private async saveReadings(
        entity: Kanji,
        readings: KanjiReading[],
        options?: IRepositoryOptions | undefined,
    ): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldReadings = await KanjiReading.findAll({ where: { kanjiId: entity.id }, ...sequelizeOptions });
        const readingsDiff = diffArraySet(oldReadings, readings, reading => reading.reading);
        await handleDiff(readingsDiff, {
            async onAdded(reading) {
                reading.kanjiId = entity.id;
                await reading.save(sequelizeOptions);
            },
            async onRemoved(reading) {
                await reading.destroy(sequelizeOptions);
            },
        });
    }

    /**
     * Saves the meanings of the word to the database.
     * @param entity The entity to save.
     * @param meanings The meanings to save.
     * @param options The sequelize options.
     */
    private async saveMeanings(
        entity: Kanji,
        meanings: KanjiMeaning[],
        options?: IRepositoryOptions | undefined,
    ): Promise<void> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldMeanings = await KanjiMeaning.findAll({ where: { kanjiId: entity.id }, ...sequelizeOptions });
        const meaningsDiff = diffArraySet(oldMeanings, meanings, meaning => meaning.meaning);
        await handleDiff(meaningsDiff, {
            async onAdded(meaning) {
                meaning.kanjiId = entity.id;
                await meaning.save(sequelizeOptions);
            },
            async onRemoved(meaning) {
                await meaning.destroy(sequelizeOptions);
            },
        });
    }

    private embeddingWeightedPriority(embeddingColumn: string, target: number[]): Literal {
        let targetString: string;
        if (typeof target === 'string') targetString = target;
        else targetString = '[' + target.join(',') + ']';
        return literal(
            `-LOG(GREATEST(0.5 * RANDOM(), 1e-10))/GREATEST(1 - (${embeddingColumn} <=> '${targetString}') / 2, 1e-10)`,
        );
    }
}

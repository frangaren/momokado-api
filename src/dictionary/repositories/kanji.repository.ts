import { KanjiMeaning } from '@momokado/dictionary/models/kanji-meaning.model';
import { KanjiReading } from '@momokado/dictionary/models/kanji-reading.model';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { Injectable } from '@nestjs/common';

/**
 * The interface of a repository for kanji.
 */
export interface IKanjiRepository extends IRepository<Kanji> {
    /**
     * Finds a kanji.
     * @param kanji The kanji.
     * @param options A kanji object with the provied kanji or null if none exists.
     * @returns The kanji or null if not found.
     */
    findByKanji(kanji: string, options?: IRepositoryOptions): Promise<Kanji | null>;
}

export const IKanjiRepository = Symbol('IKanjiRepository');

/**
 * The implementation of a repository for kanji.
 */
@Injectable()
export class KanjiRepository extends AbstractRepository<Kanji> implements IKanjiRepository {
    public async findByKanji(kanji: string, options?: IRepositoryOptions | undefined): Promise<Kanji | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Kanji.findOne({
            where: { kanji },
            ...sequelizeOptions,
        });
        return entity;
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
            async onAdded(meaning) {
                meaning.kanjiId = entity.id;
                await meaning.save(sequelizeOptions);
            },
            async onRemoved(meaning) {
                await meaning.destroy(sequelizeOptions);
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
}

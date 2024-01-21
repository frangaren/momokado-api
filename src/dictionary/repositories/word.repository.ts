import { WordMeaning } from '@momokado/dictionary/models/word-meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { Injectable } from '@nestjs/common';

/**
 * The interface for a repository for words.
 */
export interface IWordRepository extends IRepository<Word> {
    /**
     * Finds a word.
     * @param word The dictionary form of the word to find.
     * @param options The search options.
     * @return The word if a match is found, null otherwise.
     */
    find(word: string, options?: IRepositoryOptions): Promise<Word | null>;
}

export const IWordRepository = Symbol('IWordRepository');

/**
 * The implementation for a repository for words.
 */
@Injectable()
export class WordRepository extends AbstractRepository<Word> implements IWordRepository {
    public async find(word: string, options?: IRepositoryOptions): Promise<Word | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findOne({
            where: { word },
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

import { Meaning } from '@momokado/dictionary/models/meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { Injectable } from '@nestjs/common';

/**
 * The interface for a repository for words.
 */
export interface IWordRepository extends IRepository<Word> {
    /**
     * Finds a word.
     * @param word The word to find.
     * @param options The search options.
     * @return The word if a match is found, null otherwise.
     */
    findByWord(word: string, options?: IRepositoryOptions): Promise<Word | null>;
}

export const IWordRepository = Symbol('IWordRepository');

/**
 * The implementation for a repository for words.
 */
@Injectable()
export class WordRepository extends AbstractRepository<Word> implements IWordRepository {
    public async findByWord(word: string, options?: IRepositoryOptions): Promise<Word | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Word.findOne({
            where: { word: word },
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
        const existingMeanings = await Meaning.findAll({ where: { wordId: savedEntity.id }, ...sequelizeOptions });
        const savedMeaningsIds = new Set<number>();
        await Promise.all(
            entity.meanings.map(async meaning => {
                meaning.wordId = savedEntity.id;
                const savedMeaning = await meaning.save(sequelizeOptions);
                savedMeaningsIds.add(savedMeaning.id);
            }),
        );
        await Promise.all(
            existingMeanings.map(async meaning => {
                if (savedMeaningsIds.has(meaning.id)) return;
                await meaning.destroy(sequelizeOptions);
            }),
        );
        return savedEntity.id;
    }
}

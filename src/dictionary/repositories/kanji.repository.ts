import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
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
        return savedEntity.id;
    }
}

import { Account } from '@momokado/auth/models/account.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { diffArraySet, handleDiff } from '@momokado/framework/util/diff';
import { LibraryKanji } from '@momokado/library/models/library-kanji.model';
import { LibraryWord } from '@momokado/library/models/library-word.model';
import { Library } from '@momokado/library/models/library.model';
import { Injectable } from '@nestjs/common';

/**
 * The interface of a repository for libraries.
 */
export interface ILibraryRepository extends IRepository<Library> {}

export const ILibraryRepository = Symbol('ILibraryRepository');

@Injectable()
export class LibraryRepository extends AbstractRepository<Library> implements ILibraryRepository {
    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<Library> {
        const sequelizeOptions = this.getSequelizeOptions(options);

        if (!(await Account.findByPk(id, sequelizeOptions))) {
            throw new EntityNotFoundError('library', id);
        }

        const library = new Library();
        library.id = id;

        const words = await LibraryWord.findAll({ where: { ownerId: id }, ...sequelizeOptions });
        library.words = words;

        const kanji = await LibraryKanji.findAll({ where: { ownerId: id }, ...sequelizeOptions });
        library.kanji = kanji;

        return library;
    }

    public override async save(newLibrary: Library, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const oldLibrary = await this.get(newLibrary.id, options);

        const wordsDiff = diffArraySet(oldLibrary.words, newLibrary.words, x => x.wordId);
        const wordsPromise = handleDiff(wordsDiff, {
            async onAdded(word) {
                word.ownerId = newLibrary.id;
                await word.save(sequelizeOptions);
            },
            async onRemoved(word) {
                await word.destroy(sequelizeOptions);
            },
        });

        const kanjiDiff = diffArraySet(oldLibrary.kanji, newLibrary.kanji, x => x.kanjiId);
        const kanjiPromise = handleDiff(kanjiDiff, {
            async onAdded(kanji) {
                kanji.ownerId = newLibrary.id;
                await kanji.save(sequelizeOptions);
            },
            async onRemoved(kanji) {
                await kanji.destroy(sequelizeOptions);
            },
        });

        await Promise.all([wordsPromise, kanjiPromise]);
        return newLibrary.id;
    }
}

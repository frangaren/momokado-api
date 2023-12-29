import { Library } from '@momokado/library/models/library.model';
import { ILibraryRepository } from '@momokado/library/repositories/library.repository';
import { Inject, Injectable } from '@nestjs/common';

/**
 * The library service.
 */
@Injectable()
export class LibraryService {
    public constructor(@Inject(ILibraryRepository) private readonly libraryRepository: ILibraryRepository) {}

    /**
     * Retrieves a library by id.
     * @param id The id of the library.
     * @returns The library with the specified id.
     */
    public async retrieve(id: number): Promise<Library> {
        const library = await this.libraryRepository.get(id);
        return library;
    }

    /**
     * Updates the library specified.
     * @param id The id of the library.
     * @param words The words to set on the library.
     * @param kanji The kanji to set on the library.
     * @returns The library update.
     */
    public async update(id: number, words: number[], kanji: number[]): Promise<Library> {
        const library = await this.libraryRepository.get(id);
        library.setWords(words);
        library.setKanji(kanji);
        library.id = await this.libraryRepository.save(library);
        return library;
    }
}

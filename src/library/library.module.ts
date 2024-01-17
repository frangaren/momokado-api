import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { LibraryController } from '@momokado/library/controllers/library.controller';
import { LibraryKanji } from '@momokado/library/models/library-kanji.model';
import { LibraryWord } from '@momokado/library/models/library-word.model';
import { ILibraryRepository, LibraryRepository } from '@momokado/library/repositories/library.repository';
import { LibraryService } from '@momokado/library/services/library.service';
import { Module } from '@nestjs/common';

/**
 * The library module.
 */
@Module({
    controllers: [LibraryController],
    imports: [PersistenceModule.forFeature([LibraryKanji, LibraryWord])],
    providers: [{ provide: ILibraryRepository, useClass: LibraryRepository }, LibraryService],
})
export class LibraryModule {}

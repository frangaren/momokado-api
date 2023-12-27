import { KanjiController } from '@momokado/dictionary/controllers/kanji.controller';
import { WordController } from '@momokado/dictionary/controllers/word.controller';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Meaning } from '@momokado/dictionary/models/meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { IKanjiRepository, KanjiRepository } from '@momokado/dictionary/repositories/kanji.repository';
import { IWordRepository, WordRepository } from '@momokado/dictionary/repositories/word.repository';
import { KanjiService } from '@momokado/dictionary/services/kanji.service';
import { WordService } from '@momokado/dictionary/services/word.service';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';

/**
 * The dictionary module.
 */
@Module({
    controllers: [KanjiController, WordController],
    imports: [PersistenceModule.forFeature([Kanji, Meaning, Word])],
    providers: [
        { provide: IKanjiRepository, useClass: KanjiRepository },
        { provide: IWordRepository, useClass: WordRepository },
        KanjiService,
        WordService,
    ],
})
export class DictionaryModule {}

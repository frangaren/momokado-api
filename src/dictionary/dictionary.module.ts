import { KanjiController } from '@momokado/dictionary/controllers/kanji.controller';
import { SearchController } from '@momokado/dictionary/controllers/search.controller';
import { WordController } from '@momokado/dictionary/controllers/word.controller';
import { KanjiMeaning } from '@momokado/dictionary/models/kanji-meaning.model';
import { KanjiReading } from '@momokado/dictionary/models/kanji-reading.model';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { WordMeaning } from '@momokado/dictionary/models/word-meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { IKanjiRepository, KanjiRepository } from '@momokado/dictionary/repositories/kanji.repository';
import { IWordRepository, WordRepository } from '@momokado/dictionary/repositories/word.repository';
import { KanjiService } from '@momokado/dictionary/services/kanji.service';
import { SearchService } from '@momokado/dictionary/services/search.service';
import { TokenizerService } from '@momokado/dictionary/services/tokenizer.service';
import { WordService } from '@momokado/dictionary/services/word.service';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';

/**
 * The dictionary module.
 */
@Module({
    controllers: [KanjiController, SearchController, WordController],
    imports: [PersistenceModule.forFeature([Kanji, KanjiMeaning, KanjiReading, WordMeaning, Word])],
    providers: [
        { provide: IKanjiRepository, useClass: KanjiRepository },
        { provide: IWordRepository, useClass: WordRepository },
        KanjiService,
        SearchService,
        TokenizerService,
        WordService,
    ],
    exports: [KanjiService, WordService],
})
export class DictionaryModule {}

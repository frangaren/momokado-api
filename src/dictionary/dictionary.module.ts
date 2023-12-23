import { KanjiOccurrence } from '@momokado/dictionary/models/kanji-occurrence';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Meaning } from '@momokado/dictionary/models/meaning.model';
import { Word } from '@momokado/dictionary/models/word.model';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';

/**
 * The dictionary module.
 */
@Module({
    imports: [PersistenceModule.forFeature([KanjiOccurrence, Kanji, Meaning, Word])],
})
export class DictionaryModule {}

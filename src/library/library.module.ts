import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { DeckController } from '@momokado/library/controllers/deck.controller';
import { Deck } from '@momokado/library/models/deck';
import { KanjiCard } from '@momokado/library/models/kanji-card';
import { WordCard } from '@momokado/library/models/word-card';
import { DeckRepository, IDeckRepository } from '@momokado/library/repositories/deck.repository';
import { DeckService } from '@momokado/library/services/deck.service';
import { Module } from '@nestjs/common';

/**
 * The library module.
 */
@Module({
    controllers: [DeckController],
    imports: [PersistenceModule.forFeature([Deck, KanjiCard, WordCard])],
    providers: [{ provide: IDeckRepository, useClass: DeckRepository }, DeckService],
    exports: [DeckService],
})
export class LibraryModule {}

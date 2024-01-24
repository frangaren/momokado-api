import { DictionaryModule } from '@momokado/dictionary/dictionary.module';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { LibraryModule } from '@momokado/library/library.module';
import { ReviewController } from '@momokado/study/controllers/review.controller';
import { KanjiLearningState } from '@momokado/study/models/kanji-learning-state';
import { WordLearningState } from '@momokado/study/models/word-learning-state';
import {
    ILearningStateRepository,
    LearningStateRepository,
} from '@momokado/study/repositories/learning-state.repository';
import { QuestionService } from '@momokado/study/services/question.service';
import { ReviewService } from '@momokado/study/services/review.service';
import { Module } from '@nestjs/common';

@Module({
    controllers: [ReviewController],
    imports: [
        ConfigModule,
        PersistenceModule.forFeature([KanjiLearningState, WordLearningState]),
        DictionaryModule,
        LibraryModule,
    ],
    providers: [
        { provide: ILearningStateRepository, useClass: LearningStateRepository },
        QuestionService,
        ReviewService,
    ],
})
export class StudyModule {}

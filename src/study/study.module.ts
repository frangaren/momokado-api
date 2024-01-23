import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { ReviewController } from '@momokado/study/controllers/review.controller';
import { KanjiLearningState } from '@momokado/study/models/kanji-learning-state';
import { WordLearningState } from '@momokado/study/models/word-learning-state';
import {
    ILearningStateRepository,
    LearningStateRepository,
} from '@momokado/study/repositories/learning-state.repository';
import { ReviewService } from '@momokado/study/services/review.service';
import { Module } from '@nestjs/common';

@Module({
    controllers: [ReviewController],
    imports: [PersistenceModule.forFeature([KanjiLearningState, WordLearningState])],
    providers: [{ provide: ILearningStateRepository, useClass: LearningStateRepository }, ReviewService],
})
export class StudyModule {}

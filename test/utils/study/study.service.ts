import { Like } from '@momokado/framework/util/types/like';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ForgetRequest } from '@momokado/study/dtos/forget-request.dto';
import { ReviewRatingRequest } from '@momokado/study/dtos/review-rating-request.dto';
import { KanjiLearningState } from '@momokado/study/models/kanji-learning-state';
import { LearningState } from '@momokado/study/models/learning-state';
import { WordLearningState } from '@momokado/study/models/word-learning-state';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { ModelCtor } from 'sequelize-typescript';
import request from 'supertest';
import { App } from 'supertest/types';

export class StudyTestService {
    protected server: App;

    public constructor(_module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
    }

    public async review(requestDto: Like<ReviewRatingRequest>, cookies: Like<SignInCookies>): Promise<void> {
        await request(this.server).patch(`/api/1/study/reviews`).set('Cookie', formatCookies(cookies)).send(requestDto);
    }

    public async forget(requestDto: Like<ForgetRequest>, cookies: Like<SignInCookies>): Promise<void> {
        await request(this.server)
            .delete(`/api/1/study/reviews/${requestDto.collection}/${requestDto.conceptId}`)
            .set('Cookie', formatCookies(cookies));
    }

    public async getLearningState(
        studentId: number,
        conceptType: ConceptType,
        conceptId: number,
    ): Promise<LearningState | null> {
        let learningStateModel: ModelCtor<LearningState>;
        switch (conceptType) {
            case ConceptType.KANJI:
                learningStateModel = KanjiLearningState;
                break;
            case ConceptType.WORD:
                learningStateModel = WordLearningState;
                break;
        }
        const entity = await learningStateModel.findOne({
            where: { studentId, conceptId },
        });
        return entity;
    }
}

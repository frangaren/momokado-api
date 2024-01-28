import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService, SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import { StudyTestService } from '@test/utils/study/study.service';
import { createZeroVector } from '@test/utils/vector';
import request from 'supertest';

describe('DELETE /api/1/study/reviews/:collection/:conceptId', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;
    let wordService: WordTestService;
    let studyService: StudyTestService;
    let words: Like<WordDto>[];
    let kanjis: Like<KanjiDto>[];
    let cookies: SignInCookies;
    let studentId: number;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
        kanjiService = new KanjiTestService(module, app);
        wordService = new WordTestService(module, app);
        studyService = new StudyTestService(module, app);

        const { cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const createAccountResponse = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: '$95ydK\\:>70A',
        });
        cookies = createAccountResponse.cookies;
        studentId = createAccountResponse.id;

        words = [
            {
                id: -1,
                word: '日曜日',
                reading: 'ニチヨウビ',
                meanings: ['Sunday'],
            },
            {
                id: -1,
                word: '月曜日',
                reading: 'ゲツヨウビ',
                meanings: ['Monday'],
            },
            {
                id: -1,
                word: '月末',
                reading: 'ゲツマツ',
                meanings: ['end of the month'],
            },
        ];
        for (const word of words) {
            word.id = (await wordService.addOrUpdate(word, adminCookies)).id;
        }

        kanjis = [
            {
                id: -1,
                kanji: '日',
                readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
                meanings: ['day', 'sun'],
            },
            {
                id: -1,
                kanji: '火',
                readings: ['ヒ', 'ビ', 'ホ', 'カ'],
                meanings: ['fire'],
            },
            {
                id: -1,
                kanji: '月',
                readings: ['ツキ', 'ゲツ', 'ガツ'],
                meanings: ['month', 'moon'],
            },
        ];
        for (const kanji of kanjis) {
            kanji.id = (
                await kanjiService.addOrUpdate(
                    {
                        ...kanji,
                        glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
                        meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
                    },
                    adminCookies,
                )
            ).id;
        }
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status if the request is valid', async () => {
        await studyService.review(
            {
                ratings: [
                    {
                        conceptType: ConceptType.KANJI,
                        conceptId: kanjis[0]!.id,
                        rating: ReviewRating.EASY,
                    },
                ],
            },
            cookies,
        );

        const response = await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/kanji/${kanjis[0]!.id}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with 200 status if the request is valid even if the concept has not been reviewed yet', async () => {
        const response = await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/kanji/${kanjis[0]!.id}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should update the learning state if the request is valid', async () => {
        await studyService.review(
            {
                ratings: [
                    {
                        conceptType: ConceptType.KANJI,
                        conceptId: kanjis[0]!.id,
                        rating: ReviewRating.EASY,
                    },
                ],
            },
            cookies,
        );

        await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/kanji/${kanjis[0]!.id}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        const kanjiLearningState = (await studyService.getLearningState(studentId, ConceptType.KANJI, kanjis[0]!.id))!;
        expect(kanjiLearningState.difficulty).toBe(0);
        expect(kanjiLearningState.repetitions).toBe(1);
        expect(kanjiLearningState.stability).toBe(0);
    });

    it('should reply with 400 status if the kanji does not exist', async () => {
        const badKanjiId = -1;
        await studyService.review(
            {
                ratings: [
                    {
                        conceptType: ConceptType.KANJI,
                        conceptId: kanjis[0]!.id,
                        rating: ReviewRating.EASY,
                    },
                ],
            },
            cookies,
        );

        const response = await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/kanji/${badKanjiId}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });

    it('should reply with 404 status if the collection does not exist', async () => {
        const badCollection = 'bad';
        await studyService.review(
            {
                ratings: [
                    {
                        conceptType: ConceptType.KANJI,
                        conceptId: kanjis[0]!.id,
                        rating: ReviewRating.EASY,
                    },
                ],
            },
            cookies,
        );

        const response = await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/${badCollection}/${kanjis[0]!.id}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });

    it('should reply with 401 status if the user is not logged in', async () => {
        await studyService.review(
            {
                ratings: [
                    {
                        conceptType: ConceptType.KANJI,
                        conceptId: kanjis[0]!.id,
                        rating: ReviewRating.EASY,
                    },
                ],
            },
            cookies,
        );

        const response = await request(app.getHttpServer())
            .delete(`/api/1/study/reviews/kanji/${kanjis[0]!.id}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
});

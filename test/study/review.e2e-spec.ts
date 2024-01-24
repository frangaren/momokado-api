import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { ReviewRatingRequest } from '@momokado/study/dtos/review-rating-request.dto';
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

describe('PATCH /api/1/study/reviews', () => {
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
                reading: 'ケツヨウビ',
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
        const requestDto = {
            ratings: [
                {
                    conceptType: ConceptType.KANJI,
                    conceptId: kanjis[0]!.id,
                    rating: ReviewRating.EASY,
                },
                {
                    conceptType: ConceptType.WORD,
                    conceptId: words[0]!.id,
                    rating: ReviewRating.HARD,
                },
            ],
        } satisfies ReviewRatingRequest;

        const response = await request(app.getHttpServer())
            .patch(`/api/1/study/reviews`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should update the learning state if the request is valid', async () => {
        const requestDto = {
            ratings: [
                {
                    conceptType: ConceptType.KANJI,
                    conceptId: kanjis[0]!.id,
                    rating: ReviewRating.EASY,
                },
                {
                    conceptType: ConceptType.WORD,
                    conceptId: words[0]!.id,
                    rating: ReviewRating.HARD,
                },
            ],
        } satisfies ReviewRatingRequest;

        await request(app.getHttpServer())
            .patch(`/api/1/study/reviews`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        const kanjiLearningState = (await studyService.getLearningState(studentId, ConceptType.KANJI, kanjis[0]!.id))!;
        expect(kanjiLearningState.difficulty).toBeGreaterThan(0);
        expect(kanjiLearningState.due.getTime()).toBeGreaterThan(new Date().getTime());
        expect(kanjiLearningState.repetitions).toBe(1);
        expect(kanjiLearningState.stability).toBeGreaterThan(0);

        const wordLearningState = (await studyService.getLearningState(studentId, ConceptType.WORD, words[0]!.id))!;
        expect(wordLearningState.difficulty).toBeGreaterThan(0);
        expect(wordLearningState.due.getTime()).toBeGreaterThan(new Date().getTime());
        expect(wordLearningState.repetitions).toBe(1);
        expect(wordLearningState.stability).toBeGreaterThan(0);
    });

    it('should reply with 400 status if the kanji does not exist', async () => {
        const badKanjiId = -1;
        const requestDto = {
            ratings: [
                {
                    conceptType: ConceptType.KANJI,
                    conceptId: badKanjiId,
                    rating: ReviewRating.EASY,
                },
                {
                    conceptType: ConceptType.WORD,
                    conceptId: words[0]!.id,
                    rating: ReviewRating.HARD,
                },
            ],
        } satisfies ReviewRatingRequest;

        const response = await request(app.getHttpServer())
            .patch(`/api/1/study/reviews`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 400 status if the word does not exist', async () => {
        const badWordId = -1;
        const requestDto = {
            ratings: [
                {
                    conceptType: ConceptType.KANJI,
                    conceptId: kanjis[0]!.id,
                    rating: ReviewRating.EASY,
                },
                {
                    conceptType: ConceptType.WORD,
                    conceptId: badWordId,
                    rating: ReviewRating.HARD,
                },
            ],
        } satisfies ReviewRatingRequest;

        const response = await request(app.getHttpServer())
            .patch(`/api/1/study/reviews`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 401 status if the user is not logged in', async () => {
        const requestDto = {
            ratings: [
                {
                    conceptType: ConceptType.KANJI,
                    conceptId: kanjis[0]!.id,
                    rating: ReviewRating.EASY,
                },
                {
                    conceptType: ConceptType.WORD,
                    conceptId: words[0]!.id,
                    rating: ReviewRating.HARD,
                },
            ],
        } satisfies ReviewRatingRequest;

        const response = await request(app.getHttpServer()).patch(`/api/1/study/reviews`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
});

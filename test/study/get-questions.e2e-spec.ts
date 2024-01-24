import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { DeckDto } from '@momokado/library/dtos/deck.dto';
import { CardType } from '@momokado/library/models/card-type';
import { ConceptType } from '@momokado/study/dtos/concept-type.dto';
import { GetQuestionsResponse } from '@momokado/study/dtos/get-question-response.dto';
import { ReviewRating } from '@momokado/study/dtos/review-rating.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService, SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import { DeckTestService } from '@test/utils/library/deck.test-service';
import { StudyTestService } from '@test/utils/study/study.service';
import { createRandomVector } from '@test/utils/vector';
import request from 'supertest';

describe('GET /api/1/study/reviews/decks/:deckId', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;
    let wordService: WordTestService;
    let deckService: DeckTestService;
    let studyService: StudyTestService;
    let words: Like<WordDto>[];
    let kanjis: Like<KanjiDto>[];
    let deck: Like<DeckDto>;
    let cookies: SignInCookies;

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
        deckService = new DeckTestService(module, app);
        studyService = new StudyTestService(module, app);

        const { cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const createAccountResponse = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: '$95ydK\\:>70A',
        });
        cookies = createAccountResponse.cookies;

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
                word: '火曜日',
                reading: 'カヨウビ',
                meanings: ['Tuesday'],
            },
            {
                id: -1,
                word: '水曜日',
                reading: 'スイヨウビ',
                meanings: ['Wednesday'],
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
            {
                id: -1,
                kanji: '水',
                readings: ['ミズ', 'スイ'],
                meanings: ['water'],
            },
            {
                id: -1,
                kanji: '曜',
                readings: ['ヨウ'],
                meanings: ['weekday'],
            },
        ];
        for (const kanji of kanjis) {
            kanji.id = (
                await kanjiService.addOrUpdate(
                    {
                        ...kanji,
                        glyphEmbedding: createRandomVector(GLYPH_EMBEDDING_SIZE),
                        meaningEmbedding: createRandomVector(MEANING_EMBEDDING_SIZE),
                    },
                    adminCookies,
                )
            ).id;
        }

        deck = {
            id: -1,
            name: 'Deck',
            cards: [
                ...words.map(word => ({
                    type: CardType.WORD,
                    content: word,
                })),
                ...kanjis.map(kanji => ({
                    type: CardType.KANJI,
                    content: kanji,
                })),
            ],
        };
        deck.id = (
            await deckService.create(
                {
                    name: deck.name,
                    cards: deck.cards.map(card => ({
                        type: card.type,
                        contentId: card.content.id,
                    })),
                },
                cookies,
            )
        ).id;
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
            .get(`/api/1/study/reviews/decks/${deck.id}/questions`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with 200 status if the request is valid even if no concept has been reviewed yet', async () => {
        const response = await request(app.getHttpServer())
            .get(`/api/1/study/reviews/decks/${deck.id}/questions`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should return the list of questions', async () => {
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
            .get(`/api/1/study/reviews/decks/${deck.id}/questions`)
            .set('Cookie', formatCookies(cookies))
            .send();
        const body = response.body as GetQuestionsResponse;

        expect(body).toHaveProperty('questions');
        expect(body.questions).toHaveLength(kanjis.length + words.length - 1);
        expect(
            body.questions
                .filter(question => question.conceptType === ConceptType.KANJI)
                .map(question => question.answer.id),
        ).not.toContainEqual(kanjis[0]!.id);
        expect(
            body.questions
                .filter(question => question.conceptType === ConceptType.KANJI)
                .map(question => question.answer.id),
        ).toEqual(expect.arrayContaining(kanjis.slice(1).map(kanji => kanji.id)));
        expect(
            body.questions
                .filter(question => question.conceptType === ConceptType.WORD)
                .map(question => question.answer.id),
        ).toEqual(expect.arrayContaining(words.map(word => word.id)));
    });

    it('should reply with 404 status if the deck does not exist', async () => {
        const badDeckId = -1;
        const response = await request(app.getHttpServer())
            .get(`/api/1/study/reviews/decks/${badDeckId}`)
            .set('Cookie', formatCookies(cookies))
            .send();
        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });

    it('should reply with 404 status if the deck belongs to other user', async () => {
        const { cookies: otherCookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone.else@test.momokado.com',
            password: '$95ydK\\:>70A',
        });

        const response = await request(app.getHttpServer())
            .get(`/api/1/study/reviews/decks/${deck.id}/questions`)
            .set('Cookie', formatCookies(otherCookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });

    it('should reply with 401 status if the user is not logged in', async () => {
        const response = await request(app.getHttpServer())
            .get(`/api/1/study/reviews/decks/${deck.id}/questions`)
            .send();
        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
});

import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { ListDecksResponse } from '@momokado/library/dtos/list-decks-response.dto';
import { CardType } from '@momokado/library/models/card-type';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService, SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import { DeckTestService } from '@test/utils/library/deck.test-service';
import { createZeroVector } from '@test/utils/vector';
import request from 'supertest';

describe('GET /api/1/library/decks', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;
    let wordService: WordTestService;
    let deckService: DeckTestService;
    let words: Like<WordDto>[];
    let kanjis: Like<KanjiDto>[];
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

        const { cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        cookies = (
            await accountService.signUpVerifyAndSignIn({
                email: 'someone@test.momokado.com',
                password: '$95ydK\\:>70A',
            })
        ).cookies;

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

        await deckService.create(
            {
                name: 'Deck 0',
                cards: [
                    { type: CardType.KANJI, contentId: kanjis[0]!.id },
                    { type: CardType.WORD, contentId: words[0]!.id },
                ],
            },
            cookies,
        );
        await deckService.create(
            {
                name: 'Deck 1',
                cards: [
                    { type: CardType.WORD, contentId: words[1]!.id },
                    { type: CardType.KANJI, contentId: kanjis[1]!.id },
                ],
            },
            cookies,
        );
        await deckService.create(
            {
                name: 'Deck 2',
                cards: [
                    { type: CardType.KANJI, contentId: kanjis[2]!.id },
                    { type: CardType.WORD, contentId: words[2]!.id },
                ],
            },
            cookies,
        );
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status if the request is valid', async () => {
        const response = await request(app.getHttpServer())
            .get(`/api/1/library/decks`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with the list of decks if the request is valid', async () => {
        const response = await request(app.getHttpServer())
            .get(`/api/1/library/decks`)
            .set('Cookie', formatCookies(cookies))
            .send();
        const body = response.body as ListDecksResponse;

        const expectedResponse: ListDecksResponse = {
            decks: [
                {
                    id: expect.any(Number),
                    name: 'Deck 0',
                    cards: [
                        {
                            type: CardType.KANJI,
                            content: kanjis[0]!,
                        },
                        {
                            type: CardType.WORD,
                            content: words[0]!,
                        },
                    ],
                },
                {
                    id: expect.any(Number),
                    name: 'Deck 1',
                    cards: [
                        {
                            type: CardType.WORD,
                            content: words[1]!,
                        },
                        {
                            type: CardType.KANJI,
                            content: kanjis[1]!,
                        },
                    ],
                },
                {
                    id: expect.any(Number),
                    name: 'Deck 2',
                    cards: [
                        {
                            type: CardType.KANJI,
                            content: kanjis[2]!,
                        },
                        {
                            type: CardType.WORD,
                            content: words[2]!,
                        },
                    ],
                },
            ],
        };
        expect(body).toEqual(expectedResponse);
    });

    it('should reply with 401 status if the user is not logged in', async () => {
        const response = await request(app.getHttpServer()).get(`/api/1/library/decks`).send();

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
});

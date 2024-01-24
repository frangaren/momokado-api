import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { PartOfSpeech } from '@momokado/dictionary/dtos/part-of-speech.dto';
import { SearchMode } from '@momokado/dictionary/dtos/search-mode.dto';
import { SearchResponse } from '@momokado/dictionary/dtos/search-response.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import { createZeroVector } from '@test/utils/vector';
import request from 'supertest';

describe('GET /api/1/dictionary', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;
    let wordService: WordTestService;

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

        const { cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const words: Like<AddOrUpdateWordRequest>[] = [
            {
                word: '日曜日',
                reading: 'にちようび',
                meanings: ['Sunday'],
            },
            {
                word: '月曜日',
                reading: 'げつようび',
                meanings: ['Monday'],
            },
            {
                word: '月末',
                reading: 'げつまつ',
                meanings: ['end of the month'],
            },
        ];
        for (const word of words) {
            await wordService.addOrUpdate(word, adminCookies);
        }

        const kanjis: Like<AddOrUpdateKanjiRequest>[] = [
            {
                kanji: '日',
                readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
                meanings: ['day', 'sun'],
                glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
                meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
            },
            {
                kanji: '火',
                readings: ['ひ', 'び', 'ほ', 'か'],
                meanings: ['fire'],
                glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
                meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
            },
            {
                kanji: '月',
                readings: ['つき', 'げつ', 'がつ'],
                meanings: ['month', 'moon'],
                glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
                meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
            },
        ];
        for (const kanji of kanjis) {
            await kanjiService.addOrUpdate(kanji, adminCookies);
        }
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status if the request is valid', async () => {
        const query = '日曜日は月曜日じゃありません。';
        const uriQuery = encodeURIComponent(query);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary?query=${uriQuery}`).send();

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with 400 status if the query is invalid', async () => {
        const badQuery = '';
        const badUriQuery = encodeURIComponent(badQuery);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary?query=${badUriQuery}`).send();

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 400 status if the mode is invalid', async () => {
        const query = '日曜日は月曜日じゃありません。';
        const uriQuery = encodeURIComponent(query);
        const badMode = 'badMode';
        const badUriMode = encodeURIComponent(badMode);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary?query=${uriQuery}&mode=${badUriMode}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should search by default in Japanese mode if the query is all in Japanese', async () => {
        const query = '日曜日は月曜日じゃありません。';
        const uriQuery = encodeURIComponent(query);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary?query=${uriQuery}`).send();
        const body = response.body as SearchResponse;

        expect(body).toHaveProperty('mode');
        expect(body.mode).toBe(SearchMode.JAPANESE);
    });

    it('should search by default in roomaji mode if the query is not in Japanese and can be interpreted as roomaji', async () => {
        const query = 'nichiyoubi';
        const uriQuery = encodeURIComponent(query);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary?query=${uriQuery}`).send();
        const body = response.body as SearchResponse;

        expect(body).toHaveProperty('mode');
        expect(body.mode).toBe(SearchMode.ROOMAJI);
    });

    it('should search by default in meaning mode if the query is not in Japanese and cannot be interpreted as roomaji', async () => {
        const query = 'day';
        const uriQuery = encodeURIComponent(query);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary?query=${uriQuery}`).send();
        const body = response.body as SearchResponse;

        expect(body).toHaveProperty('mode');
        expect(body.mode).toBe(SearchMode.MEANING);
    });

    it('should reply with the results when searching in Japanese mode', async () => {
        const query = '日曜日は月曜日じゃありません。';
        const uriQuery = encodeURIComponent(query);
        const mode = SearchMode.JAPANESE;
        const uriMode = encodeURIComponent(mode);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary?query=${uriQuery}&mode=${uriMode}`)
            .send();
        const body = response.body as SearchResponse;

        const expectedResponse: SearchResponse = {
            mode: SearchMode.JAPANESE,
            parts: [
                {
                    token: '日曜日',
                    partOfSpeech: PartOfSpeech.NOUN,
                    words: [
                        {
                            id: expect.any(Number),
                            word: '日曜日',
                            reading: 'ニチヨウビ',
                            meanings: ['Sunday'],
                        },
                    ],
                    kanji: [
                        {
                            id: expect.any(Number),
                            kanji: '日',
                            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
                            meanings: ['day', 'sun'],
                        },
                    ],
                },
                {
                    token: 'は',
                    partOfSpeech: PartOfSpeech.PARTICLE,
                    words: [],
                    kanji: [],
                },
                {
                    token: '月曜日',
                    partOfSpeech: PartOfSpeech.NOUN,
                    words: [
                        {
                            id: expect.any(Number),
                            word: '月曜日',
                            reading: 'ゲツヨウビ',
                            meanings: ['Monday'],
                        },
                    ],
                    kanji: expect.arrayContaining([
                        {
                            id: expect.any(Number),
                            kanji: '月',
                            readings: ['ツキ', 'ゲツ', 'ガツ'],
                            meanings: ['month', 'moon'],
                        },
                        {
                            id: expect.any(Number),
                            kanji: '日',
                            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
                            meanings: ['day', 'sun'],
                        },
                    ]),
                },
                {
                    token: 'じゃ',
                    partOfSpeech: PartOfSpeech.PARTICLE,
                    words: [],
                    kanji: [],
                },
                {
                    token: 'あり',
                    partOfSpeech: PartOfSpeech.AUXILIARY_VERB,
                    words: [],
                    kanji: [],
                },
                {
                    token: 'ませ',
                    partOfSpeech: PartOfSpeech.AUXILIARY_VERB,
                    words: [],
                    kanji: [],
                },
                {
                    token: 'ん',
                    partOfSpeech: PartOfSpeech.AUXILIARY_VERB,
                    words: [],
                    kanji: [],
                },
                {
                    token: '。',
                    partOfSpeech: PartOfSpeech.SYMBOL,
                    words: [],
                    kanji: [],
                },
            ],
        };

        expect(body).toEqual(expectedResponse);
    });

    it('should reply with the results when searching in meaning mode', async () => {
        const query = 'month';
        const uriQuery = encodeURIComponent(query);
        const mode = SearchMode.MEANING;
        const uriMode = encodeURIComponent(mode);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary?query=${uriQuery}&mode=${uriMode}`)
            .send();
        const body = response.body as SearchResponse;

        const expectedResponse: SearchResponse = {
            mode: SearchMode.MEANING,
            parts: [
                {
                    words: expect.arrayContaining([
                        {
                            id: expect.any(Number),
                            word: '月末',
                            reading: 'ゲツマツ',
                            meanings: ['end of the month'],
                        },
                    ]),
                    kanji: [
                        {
                            id: expect.any(Number),
                            kanji: '月',
                            readings: ['ツキ', 'ゲツ', 'ガツ'],
                            meanings: ['month', 'moon'],
                        },
                    ],
                },
            ],
        };

        expect(body).toEqual(expectedResponse);
    });

    it('should reply with the results when searching in roomaji mode', async () => {
        const query = 'getsu';
        const uriQuery = encodeURIComponent(query);
        const mode = SearchMode.ROOMAJI;
        const uriMode = encodeURIComponent(mode);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary?query=${uriQuery}&mode=${uriMode}`)
            .send();
        const body = response.body as SearchResponse;

        const expectedResponse: SearchResponse = {
            mode: SearchMode.ROOMAJI,
            parts: [
                {
                    words: [
                        {
                            id: expect.any(Number),
                            word: '月末',
                            reading: 'ゲツマツ',
                            meanings: ['end of the month'],
                        },
                        {
                            id: expect.any(Number),
                            word: '月曜日',
                            reading: 'ゲツヨウビ',
                            meanings: ['Monday'],
                        },
                    ],
                    kanji: [
                        {
                            id: expect.any(Number),
                            kanji: '月',
                            readings: ['ツキ', 'ゲツ', 'ガツ'],
                            meanings: ['month', 'moon'],
                        },
                    ],
                },
            ],
        };

        expect(body).toEqual(expectedResponse);
    });
});

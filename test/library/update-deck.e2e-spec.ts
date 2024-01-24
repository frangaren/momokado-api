import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { KanjiDto } from '@momokado/dictionary/dtos/kanji.dto';
import { WordDto } from '@momokado/dictionary/dtos/word.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { UpdateDeckResponse } from '@momokado/library/dtos/create-deck-response.dto';
import { RetrieveDeckResponse } from '@momokado/library/dtos/retrieve-deck-response.dto';
import { UpdateDeckRequest } from '@momokado/library/dtos/update-deck-request.dto';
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

describe('PUT /api/1/library/decks/:id', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;
    let wordService: WordTestService;
    let deckService: DeckTestService;
    let words: Like<WordDto>[];
    let kanjis: Like<KanjiDto>[];
    let cookies: SignInCookies;
    let deckId: number;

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

        deckId = (
            await deckService.create(
                {
                    name: 'Deck',
                    cards: [
                        { type: CardType.KANJI, contentId: kanjis[0]!.id },
                        { type: CardType.WORD, contentId: words[0]!.id },
                    ],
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
        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with the id of the deck if the request is valid', async () => {
        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as UpdateDeckResponse;

        const expectedResponse: UpdateDeckResponse = {
            id: expect.any(Number),
        };
        expect(body).toEqual(expectedResponse);
    });

    it('should create the deck if the request is valid', async () => {
        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as UpdateDeckResponse;

        const deck = await deckService.retrieve(body.id, cookies);

        const expectedDeck: RetrieveDeckResponse = {
            id: deckId,
            name: name,
            cards: [
                {
                    type: CardType.KANJI,
                    content: kanjis[1]!,
                },
                {
                    type: CardType.WORD,
                    content: words[1]!,
                },
            ],
        };
        expect(deck).toEqual(expectedDeck);
    });

    it('should reply with 400 status if the name is empty', async () => {
        const badName = '';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: badName,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 400 status if the kanji of a card does not exist', async () => {
        const name = 'Edited Deck';
        const badKanjiId = -1;
        const cards = [
            { type: CardType.KANJI, contentId: badKanjiId },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 400 status if the word of a card does not exist', async () => {
        const name = 'Edited Deck';
        const badWordId = -1;
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: badWordId },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
    });

    it('should reply with 401 status if the user is not logged in', async () => {
        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer()).put(`/api/1/library/decks/${deckId}`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should reply with 404 status if the deck does not exist', async () => {
        const badDeckId = -1;

        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${badDeckId}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });

    it('should reply with 404 status if the deck belongs to another user', async () => {
        const { cookies: otherCookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone.else@test.momokado.com',
            password: '$95ydK\\:>70A',
        });

        const name = 'Edited Deck';
        const cards = [
            { type: CardType.KANJI, contentId: kanjis[1]!.id },
            { type: CardType.WORD, contentId: words[1]!.id },
        ];

        const requestDto = {
            name: name,
            cards: cards,
        } satisfies UpdateDeckRequest;

        const response = await request(app.getHttpServer())
            .put(`/api/1/library/decks/${deckId}`)
            .set('Cookie', formatCookies(otherCookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
    });
});

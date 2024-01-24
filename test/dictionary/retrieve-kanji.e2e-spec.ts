import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { RetrieveKanjiResponse } from '@momokado/dictionary/dtos/retrieve-kanji-response.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { createZeroVector } from '@test/utils/vector';
import request from 'supertest';

describe('GET /api/1/dictionary/kanjis/:idOrKanji', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let kanjiService: KanjiTestService;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
        kanjiService = new KanjiTestService(module, app);
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });
    it('should reply with 200 status if the kanji with that id exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/kanji/${kanjiId}`).send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });

    it('should reply with 200 status if that kanji exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/kanji/${encodeURIComponent(kanji.kanji)}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });

    it('should reply with the kanji if the kanji with that id exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/kanji/${kanjiId}`).send();
        const body = response.body as RetrieveKanjiResponse;

        const expectedResponse = {
            id: expect.any(Number),
            kanji: '日',
            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
            meanings: ['day', 'sun'],
        };
        expect(body).toEqual(expectedResponse);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });

    it('should reply with the kanji if that kanji exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/kanji/${encodeURIComponent(kanji.kanji)}`)
            .send();
        const body = response.body as RetrieveKanjiResponse;

        const expectedResponse = {
            id: expect.any(Number),
            kanji: '日',
            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
            meanings: ['day', 'sun'],
        };
        expect(body).toEqual(expectedResponse);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });

    it('should reply with 404 status if the kanji with that id does not exist', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const badKanjiId = kanjiId + 1;
        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/kanji/${badKanjiId}`).send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });

    it('should reply with 404 status if that kanji does not exist', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, cookies);

        const badKanji = '月';
        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/kanji/${encodeURIComponent(badKanji)}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);

        await kanjiService.delete(kanjiId);
        await accountService.delete(accountId);
    });
});

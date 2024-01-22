import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { AddOrUpdateKanjiResponse } from '@momokado/dictionary/dtos/add-or-update-kanji-response.dto';
import { RetrieveKanjiRequest } from '@momokado/dictionary/dtos/retrieve-kanji-request.dto';
import { GLYPH_EMBEDDING_SIZE, MEANING_EMBEDDING_SIZE } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { createZeroVector } from '@test/utils/vector';
import request from 'supertest';

describe('POST /api/1/dictionary/kanji', () => {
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

    it('should reply with 201 status code if the request is valid', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateKanjiResponse;

        expect(response.statusCode).toBe(HttpStatus.CREATED);

        await kanjiService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should reply with the id of the kanji added if the request is valid', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateKanjiResponse;

        const expectedResponse: AddOrUpdateKanjiResponse = {
            id: expect.any(Number) as number,
        };
        expect(response.body).toEqual(expectedResponse);

        await kanjiService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should create the kanji in the database', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateKanjiResponse;

        const kanji = await kanjiService.get(body.id);

        const expectedResponse: Like<RetrieveKanjiRequest> = {
            id: expect.any(Number) as number,
            kanji: '日',
            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
            meanings: ['day', 'sun'],
        };
        expect(kanji).toEqual(expectedResponse);

        await kanjiService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should update the kanji in the database if it exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto1: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response1 = await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto1);
        const body1 = response1.body as AddOrUpdateKanjiResponse;

        const kanji1 = await kanjiService.get(body1.id);

        const expectedResponse1: Like<RetrieveKanjiRequest> = {
            id: expect.any(Number) as number,
            kanji: '日',
            readings: ['ヒ', 'ビ', 'カ', 'ニチ', 'ジツ'],
            meanings: ['day', 'sun'],
        };
        expect(kanji1).toEqual(expectedResponse1);

        const requestDto2: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'ふ'],
            meanings: ['day', 'other'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto2);

        const kanji2 = await kanjiService.get(body1.id);

        const expectedResponse2: Like<RetrieveKanjiRequest> = {
            id: expect.any(Number) as number,
            kanji: '日',
            readings: ['ヒ', 'ビ', 'フ'],
            meanings: ['day', 'other'],
        };
        expect(kanji2).toEqual(expectedResponse2);

        await kanjiService.delete(body1.id);
        await accountService.delete(accountId);
    });

    it('should reply with 401 status code if the user is not logged in', async () => {
        const requestDto: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response = await request(app.getHttpServer()).post(`/api/1/dictionary/kanji`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should reply with 403 status code if the user is not an admin', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const requestDto: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
            glyphEmbedding: createZeroVector(GLYPH_EMBEDDING_SIZE),
            meaningEmbedding: createZeroVector(MEANING_EMBEDDING_SIZE),
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await accountService.delete(accountId);
    });
});

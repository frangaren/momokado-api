import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { AddOrUpdateWordResponse } from '@momokado/dictionary/dtos/add-or-update-word-response.dto';
import { RetrieveWordResponse } from '@momokado/dictionary/dtos/retrieve-word-response.dto';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import request from 'supertest';

describe('POST /api/1/dictionary/words', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let wordService: WordTestService;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
        wordService = new WordTestService(module, app);
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 201 status code if the request is valid', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateWordResponse;

        expect(response.statusCode).toBe(HttpStatus.CREATED);

        await wordService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should reply with the id of the word added if the request is valid', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateWordResponse;

        const expectedResponse: AddOrUpdateWordResponse = {
            id: expect.any(Number) as number,
        };
        expect(response.body).toEqual(expectedResponse);

        await wordService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should create the word in the database', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateWordResponse;

        const word = await wordService.get(body.id);

        const expectedResponse: Like<RetrieveWordResponse> = {
            id: expect.any(Number) as number,
            word: '日曜日',
            reading: 'ニチヨウビ',
            meanings: ['Sunday'],
        };
        expect(word).toEqual(expectedResponse);

        await wordService.delete(body.id);
        await accountService.delete(accountId);
    });

    it('should update the word in the database if it exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const requestDto1: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday', 'Something'],
        };
        const response1 = await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto1);
        const body1 = response1.body as AddOrUpdateWordResponse;

        const word1 = await wordService.get(body1.id);

        const expectedResponse1: Like<RetrieveWordResponse> = {
            id: expect.any(Number) as number,
            word: '日曜日',
            reading: 'ニチヨウビ',
            meanings: ['Sunday', 'Something'],
        };
        expect(word1).toEqual(expectedResponse1);

        const requestDto2: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday', 'Something else'],
        };
        await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto2);

        const word2 = await wordService.get(body1.id);

        const expectedResponse2: Like<RetrieveWordResponse> = {
            id: expect.any(Number) as number,
            word: '日曜日',
            reading: 'ニチヨウビ',
            meanings: ['Sunday', 'Something else'],
        };
        expect(word2).toEqual(expectedResponse2);

        await wordService.delete(body1.id);
        await accountService.delete(accountId);
    });

    it('should reply with 401 status code if the user is not logged in', async () => {
        const requestDto: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const response = await request(app.getHttpServer()).post(`/api/1/dictionary/words`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should reply with 403 status code if the user is not an admin', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const requestDto: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const response = await request(app.getHttpServer())
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await accountService.delete(accountId);
    });
});

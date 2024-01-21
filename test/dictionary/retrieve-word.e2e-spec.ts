import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { RetrieveWordResponse } from '@momokado/dictionary/dtos/retrieve-word-response.dto';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import request from 'supertest';

describe('GET /api/1/dictionary/words/:idOrWord', () => {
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

    it('should reply with 200 status if the word with that id exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/words/${wordId}`).send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });

    it('should reply with 200 status if that word exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/words/${encodeURIComponent(word.word)}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });

    it('should reply with the word if the word with that id exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/words/${wordId}`).send();
        const body = response.body as RetrieveWordResponse;

        const expectedResponse: Like<RetrieveWordResponse> = {
            id: expect.any(Number) as number,
            word: '日曜日',
            reading: 'ニチヨウビ',
            meanings: ['Sunday'],
        };
        expect(body).toEqual(expectedResponse);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });

    it('should reply with the word if that word exists', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/words/${encodeURIComponent(word.word)}`)
            .send();
        const body = response.body as RetrieveWordResponse;

        const expectedResponse: Like<RetrieveWordResponse> = {
            id: expect.any(Number) as number,
            word: '日曜日',
            reading: 'ニチヨウビ',
            meanings: ['Sunday'],
        };
        expect(body).toEqual(expectedResponse);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });

    it('should reply with 404 status if the word with that id does not exist', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const badWordId = wordId + 1;
        const response = await request(app.getHttpServer()).get(`/api/1/dictionary/words/${badWordId}`).send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });

    it('should reply with 404 status if that word does not exist', async () => {
        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignInAsAdmin();
        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, cookies);

        const badWord = '月曜日';
        const response = await request(app.getHttpServer())
            .get(`/api/1/dictionary/words/${encodeURIComponent(badWord)}`)
            .send();

        expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);

        await wordService.delete(wordId);
        await accountService.delete(accountId);
    });
});

import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { Like } from '@momokado/framework/util/types/like';
import { RetrieveLibraryResponse } from '@momokado/library/dtos/retrieve-library-response.dto';
import { UpdateLibraryRequest } from '@momokado/library/dtos/update-library-request.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import { KanjiTestService } from '@test/utils/dictionary/kanji.test-service';
import { WordTestService } from '@test/utils/dictionary/word.test-service';
import { LibraryTestService } from '@test/utils/library/library.test-service';
import request from 'supertest';

describe('GET /api/1/library/libraries/:id', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let wordService: WordTestService;
    let kanjiService: KanjiTestService;
    let libraryService: LibraryTestService;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
        wordService = new WordTestService(module, app);
        kanjiService = new KanjiTestService(module, app);
        libraryService = new LibraryTestService(module, app);
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status if the library with that id exists', async () => {
        const { id: adminId, cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, adminCookies);

        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, adminCookies);

        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const library: Like<UpdateLibraryRequest> = {
            words: [wordId],
            kanji: [kanjiId],
        };
        await libraryService.update(accountId, library, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/library/libraries/${accountId}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await libraryService.delete(accountId);
        await accountService.delete(accountId);
        await kanjiService.delete(kanjiId);
        await wordService.delete(wordId);
        await accountService.delete(adminId);
    });

    it('should reply with the library if it exists', async () => {
        const { id: adminId, cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, adminCookies);

        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, adminCookies);

        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const library: Like<UpdateLibraryRequest> = {
            words: [wordId],
            kanji: [kanjiId],
        };
        await libraryService.update(accountId, library, cookies);

        const response = await request(app.getHttpServer())
            .get(`/api/1/library/libraries/${accountId}`)
            .set('Cookie', formatCookies(cookies))
            .send();
        const body = response.body as RetrieveLibraryResponse;

        const expectedResponse = {
            id: accountId,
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
        };
        expect(body).toEqual(expectedResponse);

        await libraryService.delete(accountId);
        await accountService.delete(accountId);
        await kanjiService.delete(kanjiId);
        await wordService.delete(wordId);
        await accountService.delete(adminId);
    });

    it('should reply with 401 status if the user is not signed in', async () => {
        const { id: adminId, cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, adminCookies);

        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, adminCookies);

        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const library: Like<UpdateLibraryRequest> = {
            words: [wordId],
            kanji: [kanjiId],
        };
        await libraryService.update(accountId, library, cookies);

        const response = await request(app.getHttpServer()).get(`/api/1/library/libraries/${accountId}`).send();

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await libraryService.delete(accountId);
        await accountService.delete(accountId);
        await kanjiService.delete(kanjiId);
        await wordService.delete(wordId);
        await accountService.delete(adminId);
    });

    it('should reply with 403 status if the library with that id does not belong to the user', async () => {
        const { id: adminId, cookies: adminCookies } = await accountService.signUpVerifyAndSignInAsAdmin();

        const word: Like<AddOrUpdateWordRequest> = {
            word: '日曜日',
            reading: 'にちようび',
            meanings: ['Sunday'],
        };
        const { id: wordId } = await wordService.addOrUpdate(word, adminCookies);

        const kanji: Like<AddOrUpdateKanjiRequest> = {
            kanji: '日',
            readings: ['ひ', 'び', 'か', 'にち', 'じつ'],
            meanings: ['day', 'sun'],
        };
        const { id: kanjiId } = await kanjiService.addOrUpdate(kanji, adminCookies);

        const { id: accountId, cookies } = await accountService.signUpVerifyAndSignIn({
            email: 'someone@test.momokado.com',
            password: 'C8zUsQi354%q%j',
        });

        const library: Like<UpdateLibraryRequest> = {
            words: [wordId],
            kanji: [kanjiId],
        };
        await libraryService.update(accountId, library, cookies);

        const badAccountId = accountId + 1;
        const response = await request(app.getHttpServer())
            .get(`/api/1/library/libraries/${badAccountId}`)
            .set('Cookie', formatCookies(cookies))
            .send();

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await libraryService.delete(accountId);
        await accountService.delete(accountId);
        await kanjiService.delete(kanjiId);
        await wordService.delete(wordId);
        await accountService.delete(adminId);
    });
});

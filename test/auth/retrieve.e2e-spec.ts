import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { RetrieveAccountResponse } from '@momokado/auth/dtos/retrieve-account-response.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import request from 'supertest';

describe('GET /api/1/auth/accounts/:id', () => {
    let app: INestApplication;
    let accountService: AccountTestService;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status code if the access token is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);
        const tokens = await accountService.signIn({ email, password });

        const response = await request(app.getHttpServer())
            .get(`/api/1/auth/accounts/${id}`)
            .set('Cookie', formatCookies(tokens))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with the id and the email of the account if the retrieve succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);
        const tokens = await accountService.signIn({ email, password });

        const response = await request(app.getHttpServer())
            .get(`/api/1/auth/accounts/${id}`)
            .set('Cookie', formatCookies(tokens))
            .send();

        const expectedResponse: RetrieveAccountResponse = { id, email, isVerified: true };
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the access token is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const badAccessToken = 'not.a.token';
        const response = await request(app.getHttpServer())
            .get(`/api/1/auth/accounts/${id}`)
            .set(
                'Cookie',
                formatCookies({
                    access_token: badAccessToken,
                }),
            )
            .send();

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });

    it('should return an error with status 403 if the access token belongs to a different user', async () => {
        const email1 = 'someone@test.momokado.com';
        const password1 = '$95ydK\\:>70A';
        const { id: id1 } = await accountService.signUp({ email: email1, password: password1 });
        await accountService.verify(id1);
        const tokens1 = await accountService.signIn({ email: email1, password: password1 });

        const email2 = 'someone.else@test.momokado.com';
        const password2 = '$95ydK\\:>70A';
        const { id: id2 } = await accountService.signUp({ email: email2, password: password2 });

        const response = await request(app.getHttpServer())
            .get(`/api/1/auth/accounts/${id2}`)
            .set('Cookie', formatCookies(tokens1))
            .send();

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await accountService.delete(id1);
        await accountService.delete(id2);
    });
});

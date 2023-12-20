import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { SignInResponse } from '@momokado/auth/dtos/sign-in-response.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { formatCookies, getCookies } from '@test/utils/cookies';
import request from 'supertest';

describe('PUT /api/1/auth/sessions', () => {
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

    it('should reply with 200 status code if the refresh token is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);
        const tokens = await accountService.signIn({ email, password });

        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/sessions`)
            .set('Cookie', formatCookies(tokens))
            .send();

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with the id of the account if the refresh succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);
        const tokens = await accountService.signIn({ email, password });

        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/sessions`)
            .set('Cookie', formatCookies(tokens))
            .send();

        const expectedResponse: SignInResponse = {
            accountId: id,
        };
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should refresh the cookies for the access and refresh token if the sign in succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);
        const tokens = await accountService.signIn({ email, password });

        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/sessions`)
            .set('Cookie', formatCookies(tokens))
            .send();

        const expectedCookies = {
            ['access-token']: expect.any(String),
            ['refresh-token']: expect.any(String),
        };
        const cookies = getCookies(response);
        expect(cookies).toEqual(expectedCookies);

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the refresh token is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const badRefreshToken = 'not.a.token';
        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/sessions`)
            .set(
                'Cookie',
                formatCookies({
                    ['refresh-token']: badRefreshToken,
                }),
            )
            .send();

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });
});

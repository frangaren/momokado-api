import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { SignInRequest } from '@momokado/auth/dtos/sign-in-request.dto';
import { SignInResponse } from '@momokado/auth/dtos/sign-in-response.dto';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import { getCookies } from '@test/utils/cookies';
import request from 'supertest';

describe('POST /api/1/auth/sessions', () => {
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

    it('should reply with 200 status code if the account was signed in successfully', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<SignInRequest> = {
            credentials: {
                email,
                password,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with the account id if the sign in succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<SignInRequest> = {
            credentials: {
                email,
                password,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        const expectedResponse: SignInResponse = {
            accountId: id,
        };
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should set the cookies for the access and refresh token if the sign in succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<SignInRequest> = {
            credentials: {
                email,
                password,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        const expectedCookies = {
            access_token: expect.any(String),
            refresh_token: expect.any(String),
        };
        expect(getCookies(response)).toEqual(expectedCookies);

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the email is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const badEmail = 'none@test.momokado.com';
        const requestDto: Like<SignInRequest> = {
            credentials: {
                email: badEmail,
                password,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the password is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const badPassword = 'badP@55w0rd';
        const requestDto: Like<SignInRequest> = {
            credentials: {
                email,
                password: badPassword,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });

    it('should return an error with status 403 if the account is not verified', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const requestDto: Like<SignInRequest> = {
            credentials: {
                email,
                password,
            },
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/sessions`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await accountService.delete(id);
    });
});

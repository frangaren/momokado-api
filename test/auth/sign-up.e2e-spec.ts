import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer } from '@momokado/framework/mail/mock.mailer';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import request from 'supertest';

describe('POST /api/1/auth/accounts', () => {
    let app: INestApplication;
    let mailer: MockMailer;
    let accountService: AccountTestService;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        mailer = module.get<MockMailer>(IMailer);

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(module, app);
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 201 status code if the request is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;

        expect(response.statusCode).toBe(HttpStatus.CREATED);

        await accountService.delete(body.id);
    });

    it('should reply with the account created if the request is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;

        const expectedResponse: SignUpResponse = {
            id: expect.any(Number) as number,
        };

        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(body.id);
    });

    it('should create an account in the database', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;

        const account = await accountService.get(body.id);

        expect(account).not.toBeNull();

        const expectedAccount = {
            id: body.id,
            email: email,
            passwordHash: expect.any(String) as string,
            isVerified: false,
            isAdmin: false,
            createdAt: expect.any(Date) as Date,
            updatedAt: expect.any(Date) as Date,
        };

        expect(account).toMatchObject(expectedAccount);

        await accountService.delete(body.id);
    });

    it('should return an error with status 400 if the request is not valid', async () => {
        const noEmail = '';
        const password = '$95ydK\\:>70A';
        const requestDto = { email: noEmail, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty('message');
    });

    it('should send a verification mail to newly created accounts', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;

        const mail = mailer.findOne({ to: [email], template: 'auth/account/verify' });
        expect(mail).toBeDefined();

        await accountService.delete(body.id);
    });

    it('should send a mail that notifies the existence of the account to already created accounts', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        // Create
        const response1 = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body1 = response1.body as SignUpResponse;

        // Try to recreate
        const response2 = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body2 = response2.body as SignUpResponse;

        expect(body1).toEqual(body2);

        const mail = mailer.findOne({ to: [email], template: 'auth/account/already-existing' });
        expect(mail).toBeDefined();

        await accountService.delete(body1.id);
    });
});

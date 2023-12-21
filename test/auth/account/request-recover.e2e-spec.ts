import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { RecoverRequestRequest } from '@momokado/auth/dtos/recover-reqeuest-request.dto';
import { RecoverRequestResponse } from '@momokado/auth/dtos/recover-request-response.dto';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer } from '@momokado/framework/mail/mock.mailer';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import request from 'supertest';

describe('POST /api/1/auth/recover-requests', () => {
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

    it('should reply with 200 status code if an account with email exists', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<RecoverRequestRequest> = {
            email: email,
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/recover-requests`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with 200 status code if an account with email does not exist', async () => {
        const badEmail = 'non.existent@test.momokado.com';

        const requestDto: Like<RecoverRequestRequest> = {
            email: badEmail,
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/recover-requests`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);
    });

    it('should reply with an empty object if it succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<RecoverRequestRequest> = {
            email: email,
        };
        const response = await request(app.getHttpServer()).post(`/api/1/auth/recover-requests`).send(requestDto);

        const expectedResponse: RecoverRequestResponse = {};
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should send a recover mail if an account exists with the specified email exists', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const requestDto: Like<RecoverRequestRequest> = {
            email: email,
        };
        await request(app.getHttpServer()).post(`/api/1/auth/recover-requests`).send(requestDto);

        const mail = mailer.findOne({ to: [email], template: 'auth/account/recover' });
        expect(mail).toBeDefined();

        await accountService.delete(id);
    });

    it('should not send a recover mail if an account exists with the specified email does not exist', async () => {
        const badEmail = 'non.existent@test.momokado.com';

        const requestDto: Like<RecoverRequestRequest> = {
            email: badEmail,
        };
        await request(app.getHttpServer()).post(`/api/1/auth/recover-requests`).send(requestDto);

        const mail = mailer.findOne({ to: [badEmail], template: 'auth/account/recover' });
        expect(mail).not.toBeDefined();
    });
});

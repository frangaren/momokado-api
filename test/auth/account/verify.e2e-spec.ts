import { UrlBuilder } from '@innova2/url-builder';
import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { VerifyResponse } from '@momokado/auth/account/dtos/verify-response.dto';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer } from '@momokado/framework/mail/mock.mailer';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import request from 'supertest';

describe('POST /api/1/authentication/accounts/:id/verifications', () => {
    let app: INestApplication;
    let accountService: AccountTestService;
    let mailer: MockMailer;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        mailer = module.get<MockMailer>(IMailer);

        app = module.createNestApplication();
        configureApp(app);
        await app.init();

        accountService = new AccountTestService(app.getHttpServer());
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 200 status code if the account was validated successfully', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const verificationMail = mailer.findOne({ to: [email], template: 'auth/account/verify' })!;
        const verificationUrl: string = verificationMail.context['verificationUrl'];
        const verificationToken = UrlBuilder.createFromUrl(verificationUrl).getQueryParams().get('verification_token')!;

        const requestDto = { token: verificationToken };

        const response = await request(app.getHttpServer())
            .post(`/api/1/auth/accounts/${id}/verifications`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with the account id if the verification succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const verificationMail = mailer.findOne({ to: [email], template: 'auth/account/verify' })!;
        const verificationUrl: string = verificationMail.context['verificationUrl'];
        const verificationToken = UrlBuilder.createFromUrl(verificationUrl).getQueryParams().get('verification_token')!;

        const requestDto = { token: verificationToken };

        const response = await request(app.getHttpServer())
            .post(`/api/1/auth/accounts/${id}/verifications`)
            .send(requestDto);

        const expectedResponse: VerifyResponse = {
            accountId: id,
        };

        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should verify the account in the database', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const verificationMail = mailer.findOne({ to: [email], template: 'auth/account/verify' })!;
        const verificationUrl: string = verificationMail.context['verificationUrl'];
        const verificationToken = UrlBuilder.createFromUrl(verificationUrl).getQueryParams().get('verification_token')!;

        const requestDto = { token: verificationToken };

        await request(app.getHttpServer()).post(`/api/1/auth/accounts/${id}/verifications`).send(requestDto);

        const account = await accountService.find(id);

        expect(account).not.toBeNull();
        expect(account!.verified).toBeTruthy();

        await accountService.delete(id);
    });

    it('should return an error with status 400 if the request is not valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const requestDto = {};

        const response = await request(app.getHttpServer())
            .post(`/api/1/auth/accounts/${id}/verifications`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty('message');

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the token is not valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });

        const badToken =
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
        const requestDto = { token: badToken };

        const response = await request(app.getHttpServer())
            .post(`/api/1/auth/accounts/${id}/verifications`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
        expect(response.body).toHaveProperty('message');

        await accountService.delete(id);
    });

    it('should return an error with status 403 if the token is valid but does not match the account', async () => {
        const email1 = 'someone1@test.momokado.com';
        const password1 = '$95ydK\\:>70A';
        const { id: id1 } = await accountService.signUp({ email: email1, password: password1 });

        const verificationMail = mailer.findOne({ to: [email1], template: 'auth/account/verify' })!;
        const verificationUrl: string = verificationMail.context['verificationUrl'];
        const verificationToken = UrlBuilder.createFromUrl(verificationUrl).getQueryParams().get('verification_token')!;

        const email2 = 'someone2@test.momokado.com';
        const password2 = '$95ydK\\:>70A';
        const { id: id2 } = await accountService.signUp({ email: email2, password: password2 });

        const requestDto = { token: verificationToken };

        const response = await request(app.getHttpServer())
            .post(`/api/1/auth/accounts/${id2}/verifications`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);
        expect(response.body).toHaveProperty('message');

        await accountService.delete(id1);
        await accountService.delete(id2);
    });
});

import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { UpdateAccountRequest } from '@momokado/auth/dtos/update-account-request.dto';
import { UpdateAccountResponse } from '@momokado/auth/dtos/update-account-response.dto';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer } from '@momokado/framework/mail/mock.mailer';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import request from 'supertest';

describe('PUT /api/1/auth/accounts/:id', () => {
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

    it('should reply with 200 status code if the access token is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';
        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email,
                password,
            },
            email: newEmail,
            password: newPassword,
        };

        const response = await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with the id of the account if the update succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';
        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email,
                password,
            },
            email: newEmail,
            password: newPassword,
        };

        const response = await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        const expectedResponse: UpdateAccountResponse = { id };
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should update the account in the database if the update succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';
        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email,
                password,
            },
            email: newEmail,
            password: newPassword,
        };

        await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        const updatedAccount = await accountService.get(id);
        expect(updatedAccount).toBeDefined();
        expect(updatedAccount!.id).toEqual(id);
        expect(updatedAccount!.email).toEqual(newEmail);
        // In test mode (and only in test mode), the password is not hashed.
        expect(updatedAccount!.passwordHash).toEqual(newPassword);
        expect(updatedAccount!.isVerified).toEqual(false);

        await accountService.delete(id);
    });

    it('should send a verification mail if the update succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';
        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email,
                password,
            },
            email: newEmail,
            password: newPassword,
        };

        await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        const mail = mailer.findOne({ to: [email], template: 'auth/account/verify' });
        expect(mail).toBeDefined();

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the email is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';

        const badEmail = 'bad.email@test.momokado.com';

        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email: badEmail,
                password,
            },
            email: newEmail,
            password: newPassword,
        };

        const response = await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });

    it('should return an error with status 401 if the password is not correct', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';

        const badPassword = 'bad.password';

        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email,
                password: badPassword,
            },
            email: newEmail,
            password: newPassword,
        };

        const response = await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id}`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);

        await accountService.delete(id);
    });

    it('should return an error with status 403 if the credentials belongs to a different user', async () => {
        const email1 = 'someone@test.momokado.com';
        const password1 = '$95ydK\\:>70A';
        const { id: id1 } = await accountService.signUp({ email: email1, password: password1 });
        await accountService.verify(id1);

        const email2 = 'someone.else@test.momokado.com';
        const password2 = '$95ydK\\:>70A';
        const { id: id2 } = await accountService.signUp({ email: email2, password: password2 });

        const newEmail = 'someone.new@test.momokado.com';
        const newPassword = '8rmR*!Af%ht2NL';

        const requestDto: Like<UpdateAccountRequest> = {
            credentials: {
                email: email1,
                password: password1,
            },
            email: newEmail,
            password: newPassword,
        };

        const response = await request(app.getHttpServer()).patch(`/api/1/auth/accounts/${id2}`).send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.FORBIDDEN);

        await accountService.delete(id1);
        await accountService.delete(id2);
    });
});

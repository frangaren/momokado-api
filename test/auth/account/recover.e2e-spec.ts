import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { RecoverRequestResponse } from '@momokado/auth/dtos/recover-request-response.dto';
import { RecoverRequest } from '@momokado/auth/dtos/recover-request.dto';
import { Like } from '@momokado/framework/util/types/like';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AccountTestService } from '@test/utils/auth/account.test-service';
import request from 'supertest';

describe('POST /api/1/auth/recover-requests', () => {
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

    it('should reply with 200 status code if the recover request is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const recoverToken = await accountService.requestRecover(email);

        const newPassword = 'De&KKYKX!6!3SR';
        const requestDto: Like<RecoverRequest> = {
            password: newPassword,
        };
        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/recover-requests`)
            .set('Authorization', `Bearer ${recoverToken}`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.OK);

        await accountService.delete(id);
    });

    it('should reply with an object with the id of the account if it succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const recoverToken = await accountService.requestRecover(email);

        const newPassword = 'De&KKYKX!6!3SR';
        const requestDto: Like<RecoverRequest> = {
            password: newPassword,
        };
        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/recover-requests`)
            .set('Authorization', `Bearer ${recoverToken}`)
            .send(requestDto);

        const expectedResponse: RecoverRequestResponse = { accountId: id };
        expect(response.body).toEqual(expectedResponse);

        await accountService.delete(id);
    });

    it('should update the account in the database if it succeeds', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const { id } = await accountService.signUp({ email, password });
        await accountService.verify(id);

        const recoverToken = await accountService.requestRecover(email);

        const newPassword = 'De&KKYKX!6!3SR';
        const requestDto: Like<RecoverRequest> = {
            password: newPassword,
        };
        await request(app.getHttpServer())
            .put(`/api/1/auth/recover-requests`)
            .set('Authorization', `Bearer ${recoverToken}`)
            .send(requestDto);

        const updatedAccount = await accountService.get(id);
        expect(updatedAccount).toBeDefined();
        // In test mode (and only in test mode), the password is not hashed.
        expect(updatedAccount!.passwordHash).toEqual(newPassword);

        await accountService.delete(id);
    });

    it('should reply with 401 status code if the token is invalid', async () => {
        const badRecoverToken = 'bad.recover.token';

        const newPassword = 'De&KKYKX!6!3SR';
        const requestDto: Like<RecoverRequest> = {
            password: newPassword,
        };

        const response = await request(app.getHttpServer())
            .put(`/api/1/auth/recover-requests`)
            .set('Authorization', `Bearer ${badRecoverToken}`)
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.UNAUTHORIZED);
    });
});

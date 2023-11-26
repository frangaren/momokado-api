import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { Account } from '@momokado/auth/account/account.model';
import { SignUpResponse } from '@momokado/auth/account/dtos/sign-up-response.dto';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import request from 'supertest';

describe('POST /api/1/authentication/accounts', () => {
    let app: INestApplication;
    let _sequelize: Sequelize;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        _sequelize = module.get<Sequelize>(Sequelize);

        app = module.createNestApplication();
        configureApp(app);
        await app.init();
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

        const account = await Account.findByPk(body.id);
        await account?.destroy();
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

        const account = await Account.findByPk(body.id);
        await account?.destroy();
    });

    it('should create an account in the database', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;

        const account = await Account.findByPk(body.id);

        expect(account).not.toBeNull();

        const expectedAccount = {
            id: body.id,
            email: email,
            passwordHash: expect.any(String) as string,
            createdAt: expect.any(Date) as Date,
            updatedAt: expect.any(Date) as Date,
        };

        expect(account).toMatchObject(expectedAccount);

        await account?.destroy();
    });

    it('should return an error with status 400 status if the request is not valid', async () => {
        const noEmail = '';
        const password = '$95ydK\\:>70A';
        const requestDto = { email: noEmail, password };

        const response = await request(app.getHttpServer()).post('/api/1/auth/accounts').send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty('message');
    });
});

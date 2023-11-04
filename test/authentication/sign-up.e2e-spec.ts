import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { DbAccount } from '@momokado/authentication/domain/account/persistence/account.db-entity';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Knex } from 'knex';
import request from 'supertest';

describe('POST /api/1/authentication/accounts', () => {
    let app: INestApplication;
    let database: DatabaseConnection;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        database = module.get<DatabaseConnection>(DATABASE_CONNECTION_TOKEN);

        app = module.createNestApplication();
        configureApp(app);
        await app.init();
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should reply with 201 status code if the request is valid', async () => {
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            database('accounts');

        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);
        const body = response.body as SignUpResponse;

        expect(response.statusCode).toBe(HttpStatus.CREATED);

        await accounts().where('id', body.id).delete();
    });

    it('should reply with the account created if the request is valid', async () => {
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            database('accounts');

        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);
        const body = response.body as SignUpResponse;

        const expectedResponse: SignUpResponse = {
            id: expect.any(String) as string,
            email: email,
        };

        expect(response.body).toEqual(expectedResponse);

        await accounts().where('id', body.id).delete();
    });

    it('should create an account in the database', async () => {
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            database('accounts');

        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);
        const body = response.body as SignUpResponse;

        const allAccounts = await accounts().where('id', body.id).select();

        expect(allAccounts).toHaveLength(1);

        const account = allAccounts[0];

        const expectedAccount = {
            id: body.id,
            email: email,
            password_hash: expect.any(String) as string,
        };

        expect(account).toStrictEqual(expectedAccount);

        await accounts().where('id', body.id).select();
    });

    it('should return an error with status 400 status if the request is not valid', async () => {
        const noEmail = '';
        const password = '$95ydK\\:>70A';
        const requestDto = { email: noEmail, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty('message');
    });
});

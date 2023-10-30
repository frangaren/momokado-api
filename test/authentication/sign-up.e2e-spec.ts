import { configureApp } from '@momokado/app';
import { AppModule } from '@momokado/app.module';
import { DatabaseConnection } from '@momokado/persistence/database/database-connection';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

describe('POST /api/1/authentication/accounts', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    let app: INestApplication;
    let database: DatabaseConnection;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        database = module.get<DatabaseConnection>(DatabaseConnection);

        app = module.createNestApplication();
        configureApp(app);
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    it('should reply with 201 status code if the request is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.CREATED);

        await database('accounts').where('id', response.body.id).delete();
    });

    it('should reply with the account created if the request is valid', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        const expectedResponse = {
            id: expect.any(String),
            email: email,
        };

        expect(response.body).toEqual(expectedResponse);

        await database('accounts').where('id', response.body.id).delete();
    });

    it('should create an account in the database', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        const account = await database('accounts')
            .where('id', response.body.id)
            .select();

        const expectedAccount = {
            id: response.body.id,
            email: email,
            hashedPassword: expect.any(String),
        };

        expect(account).toStrictEqual(expectedAccount);

        await database('accounts').where('id', response.body.id).select();
    });

    it('should return an error with status 400 status if the request is not valid', async () => {
        const noEmail = '';
        const password = '$95ydK\\:>70A';
        const requestDto = { email: noEmail, password };

        const response = await request(app.getHttpServer())
            .post('/authentication/account')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty('message');
    });
});

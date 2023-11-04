import { configureApp } from '@momokado/app';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import { SignUpController } from '@momokado/authentication/use-cases/sign-up/sign-up.controller';
import {
    EmailAlreadyExistsError,
    SignUp,
} from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createMockUseCase } from '@test/utils/domain-driven-design/mock.use-case.factory';
import request from 'supertest';

describe('SignUpController', () => {
    const signUpMock = createMockUseCase<SignUp>();

    let app: INestApplication;

    beforeEach(async () => {
        signUpMock.execute.mockImplementation(request =>
            Promise.resolve(new SignUpResponse('mock-id', request.email)),
        );

        const module = await Test.createTestingModule({
            controllers: [SignUpController],
            providers: [
                {
                    provide: SignUp,
                    useValue: signUpMock,
                },
            ],
        }).compile();

        app = module.createNestApplication();
        configureApp(app);
        await app.init();
    });

    afterEach(async () => {
        await app.close();
        jest.restoreAllMocks();
    });

    it('should call the use case with the `requestDto`', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        const expectedResponse = new SignUpResponse('mock-id', email);

        expect(response.statusCode).toBe(HttpStatus.CREATED);
        expect(response.body).toEqual(expectedResponse);
        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(signUpMock.execute).toBeCalledWith(requestDto);
    });

    it('should return the response of the use case', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        const expectedResponse = (await signUpMock.execute.mock.results[0]
            ?.value) as SignUpResponse;

        expect(response.body).toEqual(expectedResponse);
    });

    it('should return 201 HTTP status on success', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.CREATED);
    });

    it('should return an error message if the email already exists', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        signUpMock.execute.mockRejectedValue(
            new EmailAlreadyExistsError(Email.from(email)),
        );

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.body).toHaveProperty('message');
    });

    it('should return 409 HTTP status if the email already exists', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        signUpMock.execute.mockRejectedValue(
            new EmailAlreadyExistsError(Email.from(email)),
        );

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.CONFLICT);
    });

    it('should return 500 HTTP status if some other error occurs', async () => {
        const email = 'someone@test.momokado.com';
        const password = '$95ydK\\:>70A';
        const requestDto = { email, password };

        signUpMock.execute.mockRejectedValue(new Error());

        const response = await request(app.getHttpServer())
            .post('/api/1/authentication/accounts')
            .send(requestDto);

        expect(response.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });
});

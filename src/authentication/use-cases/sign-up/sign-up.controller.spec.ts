import { configureApp } from '@momokado/app';
import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-response.dto';
import { SignUpController } from '@momokado/authentication/use-cases/sign-up/sign-up.controller';
import { UseCase } from '@momokado/domain-driven-design/application/use-case';
import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createMockUseCase } from '@test/utils/domain-driven-design/mock-use-case.factory';
import request from 'supertest';

describe('SignUpController', () => {
    const signUpMock =
        createMockUseCase<UseCase<SignUpRequest, SignUpResponse>>();

    let app: INestApplication;

    beforeEach(async () => {
        signUpMock.execute.mockImplementation(request =>
            Promise.resolve(new SignUpResponse('mock-id', request.email)),
        );

        const module = await Test.createTestingModule({
            controllers: [SignUpController],
            providers: [
                {
                    provide: UseCase(SignUpRequest, SignUpResponse),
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
});

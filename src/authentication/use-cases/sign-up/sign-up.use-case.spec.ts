import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { AccountRepository } from '@momokado/authentication/domain/account/persistence/account.repository';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.request';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import {
    EmailAlreadyExistsError,
    SignUp,
} from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { PersistenceModule } from '@momokado/persistence/persistence.module';
import { MockUnitOfWork } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work';
import { MockUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work.factory';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { Test } from '@nestjs/testing';

jest.mock('@momokado/persistence/database/database.module');
jest.mock('@momokado/persistence/unit-of-work/unit-of-work.module');
jest.mock('@momokado/authentication/domain/password-hash/password-hash.value');

describe('SignUp', () => {
    let mockAccountRepository: jest.Mocked<AccountRepository>;
    let mockUnitOfWork: MockUnitOfWork;
    let mockUnitOfWorkFactory: MockUnitOfWorkFactory;
    let mockSignUp: SignUp;

    beforeEach(async () => {
        const module = await Test.createTestingModule({
            imports: [PersistenceModule],
            providers: [SignUp],
        }).compile();

        mockUnitOfWork = new MockUnitOfWork();
        mockUnitOfWork.ignoreFactories = true;

        mockAccountRepository = await mockUnitOfWork.getRepositoryFor(Account);
        mockAccountRepository.existsWithEmail.mockResolvedValue(false);

        mockUnitOfWorkFactory = module.get(UnitOfWorkFactory);
        mockUnitOfWorkFactory.create.mockReturnValue(mockUnitOfWork);

        mockSignUp = module.get(SignUp);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should call account sign up with email and password', async () => {
        const mockAccountSignUp = jest.spyOn(Account, 'signUp');
        mockAccountSignUp.mockImplementation(
            (email, passwordHash) =>
                new Account(AccountId.generate(), email, passwordHash),
        );

        const emailValue = 'someone@test.momokado.com';
        const passwordValue = '4h3b@QPd!d%T!2';

        const email = Email.from(emailValue);
        const password = Password.from(passwordValue);
        const passwordHash = await PasswordHash.fromHashed(password);

        const request = new SignUpRequest();
        request.email = emailValue;
        request.password = passwordValue;

        await mockSignUp.execute(request);

        expect(mockAccountSignUp).toBeCalledWith(email, passwordHash);
    });

    it('should call account repository save', async () => {
        const signUpMock = jest.spyOn(Account, 'signUp');
        signUpMock.mockImplementation(
            (email, passwordHash) =>
                new Account(AccountId.generate(), email, passwordHash),
        );

        const emailValue = 'someone@test.momokado.com';
        const passwordValue = '4h3b@QPd!d%T!2';

        const email = Email.from(emailValue);
        const password = Password.from(passwordValue);
        const passwordHash = await PasswordHash.fromHashed(password);

        const request = new SignUpRequest();
        request.email = emailValue;
        request.password = passwordValue;

        await mockSignUp.execute(request);

        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        const account = new Account(expect.any(AccountId), email, passwordHash);

        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(mockAccountRepository.save).toBeCalledWith(account);
    });

    it('should return a `SignUpResponse` as a response', async () => {
        const signUpMock = jest.spyOn(Account, 'signUp');
        signUpMock.mockImplementation(
            (email, passwordHash) =>
                new Account(AccountId.generate(), email, passwordHash),
        );

        const emailValue = 'someone@test.momokado.com';
        const passwordValue = '4h3b@QPd!d%T!2';

        const request = new SignUpRequest();
        request.email = emailValue;
        request.password = passwordValue;

        const response = await mockSignUp.execute(request);

        const expectedResponse = new SignUpResponse(
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
            expect.any(String),
            emailValue,
        );

        expect(response).toStrictEqual(expectedResponse);
    });

    it('should throw an `EmailAlreadyExistsError` when the `repository.existsWithEmail` returns true', async () => {
        mockAccountRepository.existsWithEmail.mockResolvedValue(true);

        const emailValue = 'someone@test.momokado.com';
        const passwordValue = '4h3b@QPd!d%T!2';

        const request = new SignUpRequest();
        request.email = emailValue;
        request.password = passwordValue;

        const result = mockSignUp.execute(request);

        await expect(result).rejects.toThrow(EmailAlreadyExistsError);
    });
});

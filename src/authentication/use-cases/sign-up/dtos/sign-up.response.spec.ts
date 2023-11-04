import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';

jest.mock('@momokado/authentication/domain/password-hash/password-hash.value');

describe('SignUpResponse', () => {
    describe('constructor(id, email)', () => {
        it('should create a `SignUpResponseDto` instance with id and email', () => {
            const id = '56b89d89-6056-4ec8-a823-c2054000bdc7';
            const email = 'someone@test.momokado.com';

            const dto = new SignUpResponse(id, email);

            expect(dto.id).toBe(id);
            expect(dto.email).toBe(email);
        });
    });

    describe('from(account)', () => {
        it('should create a `SignUpResponse` instance from an account', async () => {
            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('pND9yUihn6$2jz');
            const passwordHash = await PasswordHash.fromHashed(password);

            const account = new Account(id, email, passwordHash);

            const dto = SignUpResponse.from(account);

            expect(dto.id).toBe(id.value);
            expect(dto.email).toBe(email.value);
        });
    });
});

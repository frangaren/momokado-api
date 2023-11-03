import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { MockHash } from '@momokado/authentication/domain/password-hash/__mocks__/mock-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';

describe('Account', () => {
    describe('Account.signUp(id, email, passwordHash)', () => {
        it('should create an account with id, email and password hash', () => {
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('B33$QR2Cp^*ux*');
            const passwordHash = MockHash.from(password);

            const account = Account.signUp(email, passwordHash);

            expect(account.id).toBeInstanceOf(AccountId);
            expect(account.email).toBe(email);
            expect(account.passwordHash).toBe(passwordHash);
        });
    });
});

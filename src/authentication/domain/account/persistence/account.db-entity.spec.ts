import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { DbAccount } from '@momokado/authentication/domain/account/persistence/account.db-entity';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';

describe('DbAccount', () => {
    describe('toDatabase(account)', () => {
        it('should convert an account to its database representation', async () => {
            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('BWWY%3^&w&Qyi9');
            const passwordHash = await PasswordHash.fromHashed(password);
            const account = new Account(id, email, passwordHash);

            const dbAccount = DbAccount.toDatabase(account);

            expect(dbAccount).toStrictEqual({
                id: id.value,
                email: email.value,
                password_hash: passwordHash.value,
            });
        });
    });

    describe('fromDatabase(dbAccount)', () => {
        it('should convert an account to its database representation', () => {
            const dbAccount = {
                id: '4601b9a7-42bb-4287-9df2-3473e79a0e9e',
                email: 'someone@test.momokado.com',
                password_hash:
                    '$2a$10$pUjYiW.kETSa9eslFKhFI..chcCQ6a1RwrwDXAAnFqcBiDlone8sO',
            };

            const account = DbAccount.fromDatabase(dbAccount);

            expect(account.id.value).toBe(dbAccount.id);
            expect(account.email.value).toBe(dbAccount.email);
            expect(account.passwordHash.value).toBe(dbAccount.password_hash);
        });
    });
});

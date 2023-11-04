import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';

/**
 * The database representation of an account.
 */
export interface DbAccount {
    /**
     * The identifier.
     */
    id: string;

    /**
     * The email.
     */
    email: string;

    /**
     * The password hash.
     */
    password_hash: string;
}

export namespace DbAccount {
    /**
     * Maps from an account to its database representation.
     * @param account An account.
     * @returns The database representation from an account.
     */
    export function toDatabase(account: Account): DbAccount {
        return {
            id: account.id.value,
            email: account.email.value,
            password_hash: account.passwordHash.value,
        };
    }

    /**
     * Maps from the database representation of an account to accounts.
     * @param dbAccount The database representation of an account.
     * @returns An account.
     */
    export function fromDatabase(dbAccount: DbAccount): Account {
        const id = AccountId.from(dbAccount.id);
        const email = Email.from(dbAccount.email);
        const passwordHash = PasswordHash.from(dbAccount.password_hash);
        const account = new Account(id, email, passwordHash);
        return account;
    }
}

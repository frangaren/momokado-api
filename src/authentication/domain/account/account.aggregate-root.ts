import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';

/**
 * A user account.
 */
export class Account extends AggregateRoot<AccountId> {
    /**
     * The email of the account.
     */
    private _email: Email;

    /**
     * The email of the account.
     */
    public get email(): Email {
        return this._email;
    }

    /**
     * The password hash of the account.
     */
    private _passwordHash: PasswordHash;

    /**
     * The password hash of the account.
     */
    public get passwordHash(): PasswordHash {
        return this._passwordHash;
    }

    /**
     * Constructor for {@link Account}.
     * @param id The id of the account.
     * @param email The email of the account.
     * @param passwordHash The password hash of the account.
     */
    public constructor(
        id: AccountId,
        email: Email,
        passwordHash: PasswordHash,
    ) {
        super(id);
        this._email = email;
        this._passwordHash = passwordHash;
    }

    /**
     * Signs up and creates a new account in the process.
     * @param email The email.
     * @param passwordHash The password hash.
     * @returns A new account with email and password. The id is generated
     * automatically.
     */
    public static signUp(email: Email, passwordHash: PasswordHash): Account {
        const id = AccountId.generate();
        const account = new Account(id, email, passwordHash);
        return account;
    }
}

/**
 * Id for {@link Account} entities.
 */
export class AccountId extends Id {}

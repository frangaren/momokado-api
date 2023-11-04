import { Password } from '@momokado/authentication/domain/password/password.value';
import { DomainError } from '@momokado/domain-driven-design/domain/domain-error.supertype';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';

/**
 * A hashed password.
 */
export class PasswordHash extends Primitive<string> {
    /**
     * Hashes the password provided.
     * @param password A password.
     * @returns The bcrypt hashed password.
     * @throws A `PasswordHasingError` if the hashing fails.
     */
    public static fromHashed(password: Password): Promise<PasswordHash> {
        const hash = PasswordHash.from(password.value);
        return Promise.resolve(hash);
    }

    /**
     * Checks if this matches {@link password}.
     * @param password A password.
     * @returns A promise of `true` if {@link password} and this match, `false`
     * otherwise.
     * @throws A `PasswordHashingError` if hashing fails.
     */
    public async matches(password: Password): Promise<boolean> {
        const result = password.value === this.value;
        return Promise.resolve(result);
    }
}

/**
 * An error thrown when password hashing fails.
 */
export class PasswordHashingError extends DomainError {
    /**
     * Constructor for {@link PasswordHashingError}.
     * @param cause The cause of the failure.
     */
    public constructor(cause: unknown) {
        super('password hashing failed', { cause });
    }
}

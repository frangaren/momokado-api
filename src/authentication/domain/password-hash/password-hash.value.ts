import { Password } from '@momokado/authentication/domain/password/password.value';
import { DomainError } from '@momokado/domain-driven-design/domain/domain-error.supertype';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';
import bcrypt from 'bcrypt';

/**
 * A hashed password.
 */
export class PasswordHash extends Primitive<string> {
    /**
     * Number of rounds used when hashing.
     */
    protected static readonly ROUNDS = 10;

    /**
     * Hashes the password provided.
     * @param password A password.
     * @returns The hashed password.
     * @throws A `PasswordHasingError` if the hashing fails.
     */
    public static async fromHashed(password: Password): Promise<PasswordHash> {
        let hash;
        try {
            hash = await bcrypt.hash(password.value, PasswordHash.ROUNDS);
        } catch (cause) {
            throw new PasswordHashingError(cause);
        }
        return PasswordHash.from(hash);
    }

    /**
     * Checks if this matches {@link password}.
     * @param password A password.
     * @returns A promise of `true` if {@link password} and this match, `false`
     * otherwise.
     * @throws A `PasswordHashingError` if hashing fails.
     */
    public async matches(password: Password): Promise<boolean> {
        try {
            return await bcrypt.compare(password.value, this.value);
        } catch (cause) {
            throw new PasswordHashingError(cause);
        }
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

import { Password } from '@momokado/authentication/domain/password/password.value';
import { Value } from '@momokado/domain-driven-design/domain/value/value.supertype';

/**
 * A hashed password.
 */
export interface PasswordHash extends Value {
    /**
     * Checks if this matches {@link password}.
     * @param password A password.
     * @returns A promise of `true` if {@link password} and this match, `false`
     * otherwise.
     * @throws A `PasswordHashingError` if hashing fails.
     */
    matches(password: Password): Promise<boolean>;
}

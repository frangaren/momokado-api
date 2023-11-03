import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { DomainError } from '@momokado/domain-driven-design/domain/domain-error.supertype';
import { createInjectionToken } from '@momokado/util/nestjs/tokens/injection-token.factory';

/**
 * A factory for {@link PasswordHash}.
 */
export interface PasswordHasher {
    /**
     * Creates a {@link PasswordHash} from a {@link Password}.
     * @param password A password.
     */
    hash(password: Password): Promise<PasswordHash>;
}

/**
 * The token for the {@link PASSWORD_HASHER_TOKEN}.
 */
export const PASSWORD_HASHER_TOKEN = createInjectionToken('PasswordHasher');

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

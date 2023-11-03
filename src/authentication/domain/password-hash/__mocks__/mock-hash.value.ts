import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';

/**
 * A mock password hash.
 */
export class MockHash implements PasswordHash {
    /**
     * The hash value.
     */
    public readonly value: string;

    /**
     * Constructor for {@link MockHash}.
     * @param value The hash value.
     */
    public constructor(value: string) {
        this.value = value;
    }

    /**
     * Creates a mock hash from a password.
     * @param password a password.
     * @returns The mock hash for the password.
     */
    public static from(password: Password): MockHash {
        return new MockHash(password.value);
    }

    public matches(password: Password): Promise<boolean> {
        return Promise.resolve(this.value === password.value);
    }
}

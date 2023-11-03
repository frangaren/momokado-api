import { MockHash } from '@momokado/authentication/domain/password-hash/__mocks__/mock-hash.value';
import { PasswordHasher } from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';

/**
 * Hashes {@link Password}s into {@link MockHash}es.
 */
export class MockHasher implements PasswordHasher {
    /**
     * Number of rounds used when hashing.
     */
    public static readonly ROUNDS = 10;

    /**
     * Hashes the password provided.
     * @param password A password.
     * @returns The mock hashed password.
     * @throws A `PasswordHasingError` if the hashing fails.
     */
    public hash(password: Password): Promise<MockHash> {
        return Promise.resolve(MockHash.from(password));
    }
}

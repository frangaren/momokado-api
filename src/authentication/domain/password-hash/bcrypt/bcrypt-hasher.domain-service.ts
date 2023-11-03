import { BcryptHash } from '@momokado/authentication/domain/password-hash/bcrypt/bcrypt-hash.value';
import {
    PasswordHasher,
    PasswordHashingError,
} from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';
import bcrypt from 'bcrypt';

/**
 * Hashes {@link Password}s into {@link BcryptHash}es.
 */
export class BcryptHasher implements PasswordHasher {
    /**
     * Number of rounds used when hashing.
     */
    public static readonly ROUNDS = 10;

    /**
     * Hashes the password provided.
     * @param password A password.
     * @returns The bcrypt hashed password.
     * @throws A `PasswordHasingError` if the hashing fails.
     */
    public async hash(password: Password): Promise<BcryptHash> {
        let hash;
        try {
            hash = await bcrypt.hash(password.value, BcryptHasher.ROUNDS);
        } catch (cause) {
            throw new PasswordHashingError(cause);
        }
        return BcryptHash.from(hash);
    }
}

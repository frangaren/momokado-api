import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { PasswordHashingError } from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';
import bcrypt from 'bcrypt';

/**
 * A password hashed using bcrypt.
 */
export class BcryptHash extends Primitive<string> implements PasswordHash {
    public async matches(password: Password): Promise<boolean> {
        try {
            return await bcrypt.compare(password.value, this.value);
        } catch (cause) {
            throw new PasswordHashingError(cause);
        }
    }
}

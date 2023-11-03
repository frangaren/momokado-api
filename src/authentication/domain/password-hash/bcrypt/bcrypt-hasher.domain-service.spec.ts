import { BcryptHash } from '@momokado/authentication/domain/password-hash/bcrypt/bcrypt-hash.value';
import { BcryptHasher } from '@momokado/authentication/domain/password-hash/bcrypt/bcrypt-hasher.domain-service';
import { PasswordHashingError } from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';
import bcrypt from 'bcrypt';

describe('BcryptHasher', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this.from(password)', () => {
        it('should hash the password and create a new `BcryptHash` from the hash', async () => {
            const hash =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';
            const mockedHash = jest
                .spyOn(bcrypt, 'hash')
                .mockResolvedValue(hash as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const bcryptHasher = new BcryptHasher();
            const bcryptHash = await bcryptHasher.hash(password);

            expect(mockedHash).toBeCalledWith(
                password.value,
                BcryptHasher.ROUNDS,
            );
            expect(bcryptHash).toBeInstanceOf(BcryptHash);
            expect(bcryptHash.value).toBe(hash);
        });

        it('should throw a `PasswordHashingError` if hashing fails', async () => {
            const error = new Error('dummy error');
            jest.spyOn(bcrypt, 'hash').mockRejectedValue(error as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const bcryptHasher = new BcryptHasher();
            const bcryptHashPromise = bcryptHasher.hash(password);

            await expect(bcryptHashPromise).rejects.toThrow(
                PasswordHashingError,
            );
        });
    });
});

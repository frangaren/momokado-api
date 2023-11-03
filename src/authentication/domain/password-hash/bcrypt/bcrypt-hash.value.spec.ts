import { BcryptHash } from '@momokado/authentication/domain/password-hash/bcrypt/bcrypt-hash.value';
import { PasswordHashingError } from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';
import bcrypt from 'bcrypt';

describe('BcryptHash', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this.matches(password)', () => {
        it("should call bcrypt's comparison function and resolve true if they are equal", async () => {
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockResolvedValue(true as never);

            const correctPassword = Password.from('4h3b@QPd!d%T!2');
            const hash =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';
            const bcryptHash = new BcryptHash(hash);

            const matches = await bcryptHash.matches(correctPassword);

            expect(compare).toBeCalledWith(correctPassword.value, hash);
            expect(matches).toBeTruthy();
        });

        it("should call bcrypt's comparison function and resolve false if they are not equal", async () => {
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockResolvedValue(false as never);

            const wrongPassword = Password.from('3K#3Hiu7cJ#Kt6');
            const hash =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';
            const bcryptHash = new BcryptHash(hash);

            const matches = await bcryptHash.matches(wrongPassword);

            expect(compare).toBeCalledWith(wrongPassword.value, hash);
            expect(matches).toBeFalsy();
        });

        it('should throw a `PasswordHashingError` if the comparison fails', async () => {
            const error = new Error('dummy error');
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockRejectedValue(error as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const hash =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';
            const bcryptHash = new BcryptHash(hash);

            const matchesPromise = bcryptHash.matches(password);

            await expect(matchesPromise).rejects.toThrow(PasswordHashingError);
            expect(compare).toBeCalledWith(password.value, hash);
        });
    });
});

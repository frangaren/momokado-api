import {
    PasswordHash,
    PasswordHashingError,
} from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import bcrypt from 'bcrypt';

describe('PasswordHash', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this.hash(password)', () => {
        it('should hash the password and create a new `PasswordHash` from the hash', async () => {
            const hashValue =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';
            const mockedHash = jest
                .spyOn(bcrypt, 'hash')
                .mockResolvedValue(hashValue as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const hash = await PasswordHash.fromHashed(password);

            expect(mockedHash).toBeCalledWith(
                password.value,
                expect.any(Number),
            );
            expect(hash).toBeInstanceOf(PasswordHash);
            expect(hash.value).toBe(hashValue);
        });

        it('should throw a `PasswordHashingError` if hashing fails', async () => {
            const error = new Error('dummy error');
            jest.spyOn(bcrypt, 'hash').mockRejectedValue(error as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const hashPromise = PasswordHash.fromHashed(password);

            await expect(hashPromise).rejects.toThrow(PasswordHashingError);
        });
    });

    describe('this.matches(password)', () => {
        it("should call bcrypt's comparison function and resolve true if they are equal", async () => {
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockResolvedValue(true as never);

            const password = Password.from('4h3b@QPd!d%T!2');
            const hash = await PasswordHash.fromHashed(password);

            const matches = await hash.matches(password);

            expect(compare).toBeCalledWith(password.value, hash.value);
            expect(matches).toBeTruthy();
        });

        it("should call bcrypt's comparison function and resolve false if they are not equal", async () => {
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockResolvedValue(false as never);

            const password1 = Password.from('3K#3Hiu7cJ#Kt6');
            const password2 = Password.from('4h3b@QPd!d%T!2');
            const hash2 = await PasswordHash.fromHashed(password2);

            const matches = await hash2.matches(password1);

            expect(compare).toBeCalledWith(password1.value, hash2.value);
            expect(matches).toBeFalsy();
        });

        it('should throw a `PasswordHashingError` if the comparison fails', async () => {
            const error = new Error('dummy error');
            const compare = jest
                .spyOn(bcrypt, 'compare')
                .mockRejectedValue(error as never);

            const hashValue =
                '$2a$10$PzjZny5EabeZfwQE2y0gAeCsXYVwYsYTYVSiBzHNWlNZM5EUB/Kry';

            const password = Password.from('4h3b@QPd!d%T!2');
            const hash = PasswordHash.from(hashValue);

            const matchesPromise = hash.matches(password);

            await expect(matchesPromise).rejects.toThrow(PasswordHashingError);
            expect(compare).toBeCalledWith(password.value, hash.value);
        });
    });
});

describe('PasswordHashingError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor(cause)', () => {
        it("should create a `PasswordHashingError` with message 'password hashing failed' and `this.cause` equal to `cause`", () => {
            const message = 'password hashing failed';

            const cause = new Error('cause');
            const error = new PasswordHashingError(cause);

            expect(error.message).toBe(message);
            expect(error.cause).toBe(cause);
        });
    });
});

import {
    InvalidPasswordError,
    Password,
} from '@momokado/authentication/domain/password/password.value';

describe('Password', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('Password.from(value)', () => {
        it('should return a `Password` if value is a valid password', () => {
            const value = '@EmuGp%Mq@YPC4';
            const password = Password.from(value);
            expect(password).toBeInstanceOf(Password);
        });

        it('should throw an `InvalidPasswordError` if value is not a valid password', () => {
            const value = 'hello1234';
            expect(() => Password.from(value)).toThrow(InvalidPasswordError);
        });
    });
});

describe('InvalidPasswordError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor (value)', () => {
        describe('constructor (value)', () => {
            it("should have the message `expected a strong password, got '${value}'`", () => {
                const value = 'hello1234';
                const error = new InvalidPasswordError(value);
                expect(error.message).toBe(
                    "expected a strong password, got 'hello1234'",
                );
            });
        });
    });
});

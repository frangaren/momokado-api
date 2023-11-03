import {
    PASSWORD_HASHER_TOKEN,
    PasswordHashingError,
} from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';

describe('PASSWORD_HASHER_TOKEN', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should be defined', () => {
        expect(PASSWORD_HASHER_TOKEN).toBeDefined();
    });
});

describe('PasswordHashingError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor(cause)', () => {
        it(
            'should create a `PasswordHashingError` with message ' +
                "'password hashing failed' and `this.cause` equal to" +
                '`cause`',
            () => {
                const message = 'password hashing failed';

                const cause = new Error('cause');
                const error = new PasswordHashingError(cause);

                expect(error.message).toBe(message);
                expect(error.cause).toBe(cause);
            },
        );
    });
});

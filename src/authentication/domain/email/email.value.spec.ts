import {
    Email,
    InvalidEmailError,
} from '@momokado/authentication/domain/email/email.value';

describe('Email', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('Email.from(value)', () => {
        it('should return an `Email` if value is an email', () => {
            const value = 'contact@momokado.com';
            const email = Email.from(value);
            expect(email).toBeInstanceOf(Email);
        });

        it('should throw an `InvalidEmailError` if value is not an email', () => {
            const value = 'not@valid@momokado.com';
            expect(() => Email.from(value)).toThrow(InvalidEmailError);
        });
    });
});

describe('InvalidEmailError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor (value)', () => {
        it("should have the message `expected an email, got '${value}'`", () => {
            const value = 'not@valid@momokado.com';
            const error = new InvalidEmailError(value);
            expect(error.message).toBe(
                "expected an email, got 'not@valid@momokado.com'",
            );
        });
    });
});

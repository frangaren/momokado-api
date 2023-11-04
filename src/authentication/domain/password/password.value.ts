import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';
import { isStrongPassword } from 'class-validator';

/**
 * A password.
 */
export class Password extends Primitive<string> {
    /**
     * Minimum length.
     */
    public static readonly MINIMUM_LENGTH = 8;

    /**
     * Maximum length.
     */
    public static readonly MAXIMUM_LENGTH = 64;

    /**
     * Minimum number of lowercase letters.
     */
    public static readonly MINIMUM_LOWERCASE = 1;

    /**
     * Minimum number of uppercase letters.
     */
    public static readonly MINIMUM_UPPERCASE = 1;

    /**
     * Minimum number of numbers.
     */
    public static readonly MINIMUM_NUMBERS = 1;

    /**
     * Minimum number of symbols.
     */
    public static readonly MINIMUM_SYMBOLS = 1;

    protected static override validate(value: string): boolean {
        const requirements = {
            minLength: this.MINIMUM_LENGTH,
            minLowercase: this.MINIMUM_LOWERCASE,
            minNumbers: this.MINIMUM_NUMBERS,
            minSymbols: this.MINIMUM_SYMBOLS,
            minUppercase: this.MINIMUM_UPPERCASE,
        };
        return (
            value.length <= this.MAXIMUM_LENGTH &&
            isStrongPassword(value, requirements)
        );
    }

    protected static override createGuardError(value: string): GuardError {
        return new InvalidPasswordError(value);
    }
}

/**
 * An error thrown when the value provided to `Password.from` is not a valid
 * password.
 */
export class InvalidPasswordError extends GuardError {
    /**
     * Constructor for {@link InvalidPasswordError}.
     * @param value The invalid value.
     */
    public constructor(value: string) {
        super(`expected a strong password, got '${value}'`);
    }
}

import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';
import { Value } from '@momokado/domain-driven-design/domain/value/value.supertype';

/**
 * The base class for a primitive value object.
 */
export class Primitive<T> extends Value {
    /**
     * The value.
     */
    public readonly value: T;

    /**
     * Constructor for {@link Primitive}.
     * @param value The primitive value.
     */
    public constructor(value: T) {
        super();
        if (typeof value === 'object') {
            Object.freeze(value);
        }
        this.value = value;
    }

    /**
     * Creates a {@link Primitive} from a {@link value}.
     * Do not use on {@link Primitive} class. Create a subclass instead.
     * @param value A value.
     * @returns A primitive.
     */
    public static from<U extends typeof Primitive<unknown>>(
        this: U,
        value: ConstructorParameters<U>[0],
    ): InstanceType<U> {
        if (!this.validate(value)) {
            throw this.createGuardError(value);
        }
        return new this(value) as InstanceType<U>;
    }

    /**
     * Validates {@link _value}.
     * @param _value A value.
     * @returns `true` if {@link _value} is valid, `false` otherwise.
     */
    protected static validate<U extends typeof Primitive<unknown>>(
        this: U,
        _value: ConstructorParameters<U>[0],
    ): boolean {
        return true;
    }

    /**
     * Creates a {@link GuardError} from a value.
     * @param _value A value.
     * @returns A {@link GuardError} for value.
     */
    protected static createGuardError<U extends typeof Primitive<unknown>>(
        this: U,
        _value: ConstructorParameters<U>[0],
    ): GuardError {
        return new GuardError('expected a valid value, got something else');
    }
}

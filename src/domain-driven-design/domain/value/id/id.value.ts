import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';
import { isUUID } from 'class-validator';
import * as uuid from 'uuid';

/**
 * An identifier.
 */
export class Id extends Primitive<string> {
    /**
     * Constructor for {@link Id}.
     * Do not use. Use {@link generate} or {@link from} instead. This method
     * must be public because, otherwise, InstanceType does not work.
     * @param value The id value.
     * @internal
     */
    public constructor(value: string) {
        super(value);
    }

    /**
     * Generates a new id.
     * Do not use on {@link Id} class. Create a subclass instead.
     * @returns An id.
     */
    public static generate<T extends typeof Id>(this: T): InstanceType<T> {
        return new this(uuid.v4()) as InstanceType<T>;
    }

    protected static override validate(value: string): boolean {
        return isUUID(value, 4);
    }

    protected static override createGuardError(value: string): InvalidIdError {
        return new InvalidIdError(value);
    }
}

/**
 * An error thrown when the value provided to `Id.from` is an invalid id.
 */
export class InvalidIdError extends GuardError {
    /**
     * Constructor for {@link InvalidIdError}.
     * @param value The invalid value.
     */
    public constructor(value: string) {
        super(`expected an id, got '${value}'`);
    }
}

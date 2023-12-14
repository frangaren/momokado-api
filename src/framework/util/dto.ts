import { Constructor } from '@momokado/framework/util/types/constructor';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

/**
 * A function that takes an unknown value and validates that it conforms to a DTO class.
 * If the value conforms to the class, an instance with the values provided is returned, else a list of the errors found
 * is thrown.
 */
export type DtoValidator<T extends object> = (value: unknown) => Promise<T>;

/**
 * Creates a validator for a DTO type.
 * @param constructor A DTO constructor.
 * @returns A validator for the DTO provided.
 */
export function createDtoValidator<T extends object>(constructor: Constructor<T>): DtoValidator<T> {
    return async plain => {
        const instance = plainToClass(constructor, plain, {
            excludeExtraneousValues: true,
        });

        const errors = await validate(instance, {
            forbidUnknownValues: true,
        });
        if (errors.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-throw-literal
            throw errors;
        }

        return instance;
    };
}

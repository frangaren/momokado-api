import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

/**
 * Generates a DTO validator function.
 * @param clazz The class of the DTO.
 * @returns A DTO validator function for {@link clazz}.
 */
export function validateSyncDto<T extends object>(
    clazz: new () => T,
): (value: Record<string, unknown>) => T {
    return plainValue => {
        const value = plainToInstance(clazz, plainValue);

        const errors = validateSync(value, {
            skipMissingProperties: false,
            forbidNonWhitelisted: true,
        });
        if (errors.length > 0) {
            throw new Error(errors.toString());
        }

        return value;
    };
}

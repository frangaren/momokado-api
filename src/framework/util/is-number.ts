/**
 * The regular expression to check if a string is a number.
 */
const POSITIVE_INTEGER_REGEXP = /^\d+$/;

/**
 * Checks if a value is a number.
 * @param value A value.
 * @returns `true` if {@link value} is a number, `false` otherwise.
 */
export function isPositiveInteger(value: string): boolean {
    return POSITIVE_INTEGER_REGEXP.test(value);
}

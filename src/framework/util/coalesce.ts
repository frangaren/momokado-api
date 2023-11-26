/**
 * Finds the first defined value in a list.
 * @param values A list of values or undefined.
 * @returns The first defined value in a list or undefined if all are undefined.
 */
export function coalesce<T>(...values: (T | undefined)[]): T | undefined {
    const coalescedValue = values.find(value => value !== undefined);
    return coalescedValue;
}

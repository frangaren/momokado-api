/**
 * Checks if a value matches a query.
 * @param query A partial object defining a template to compare against values.
 * @param value A value to match to that template.
 * @returns `true` if the value matches the query, `false` otherwise.
 */
export function matches<T, U extends T>(query: T | undefined, value: any): value is U {
    if (query === undefined || query === null) {
        return true;
    }
    if (typeof value !== 'object') {
        return value === query;
    }
    if (typeof value !== typeof query || value === null) {
        return false;
    }
    const keys = Object.keys(query) as (keyof T)[];
    return keys.every(key => matches(query[key], value[key]));
}

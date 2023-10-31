import { TupleMap } from '@momokado/util/collections/map/tuple-map';
import { createInjectionToken } from '@momokado/util/nestjs/tokens/injection-token.factory';
import { InjectionToken } from '@nestjs/common';

/**
 * Creates a generic injection token.
 * @param descriptionFactory A function that creates the description for the
 * token.
 * @returns A generic injection token.
 */
export function createGenericInjectionToken<T extends [unknown, ...unknown[]]>(
    descriptionFactory?: (...args: T) => string,
): GenericInjectionToken<T> {
    const tokens = new TupleMap<T, InjectionToken>();
    return function (...args) {
        let token = tokens.get(args);
        if (!token) {
            let description;
            if (descriptionFactory) {
                description = descriptionFactory(...args);
            }
            token = createInjectionToken(description);
            tokens.set(args, token);
        }
        return token;
    };
}

/**
 * A generic provider token.
 */
export type GenericInjectionToken<in T extends unknown[]> = (
    ...args: T
) => InjectionToken;

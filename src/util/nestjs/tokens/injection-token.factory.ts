import { InjectionToken } from '@nestjs/common';

/**
 * Creates a token with a description.
 * @param description A description for the token.
 * @returns A unique token.
 */
export function createInjectionToken(description?: string): InjectionToken {
    return Symbol(description);
}

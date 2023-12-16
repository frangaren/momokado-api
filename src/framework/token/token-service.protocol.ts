import { Token, TokenPayload } from '@momokado/framework/token/dtos/token.dto';
import { DtoValidator } from '@momokado/framework/util/dto';
import { SignOptions, VerifyOptions } from 'jsonwebtoken';
import { Duration } from 'luxon';

/**
 * A service that creates and verifies tokens.
 */
export interface ITokenService<P extends TokenPayload> {
    /**
     * Validator for the payload.
     */
    validatePayload: DtoValidator<P>;

    /**
     * Creates a token.
     * @param payload The payload of the token.
     * @returns A token for the payload provided.
     */
    sign(payload: P): Promise<Token>;

    /**
     * Verifies a token and returns its payload.
     * @param token The token to verify.
     * @returns The payload of the token.
     * @throws An {@link InvalidTokenError} if the token is not valid or it is expired.
     */
    verify(token: Token): Promise<P>;

    /**
     * Gets the lifetime of a token.
     * @returns The duration of a token.
     */
    getLifetime(): Duration | undefined;

    /**
     * Gets the secret used to sign these tokens.
     * @returns The secret.
     */
    getSecret(): string;

    /**
     * Gets the verify options for the `jsonwebtoken` library.
     * @returns An options object for the `jsonwebtoken` library.
     */
    getVerifyOptions(): VerifyOptions | undefined;

    /**
     * Gets the sign options for the `jsonwebtoken` library.
     * @param payload The payload to sign.
     * @returns An options object for the `jsonwebtoken` library.
     */
    getSignOptions(payload?: P): SignOptions | undefined;
}

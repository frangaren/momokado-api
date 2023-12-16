import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Error thrown when a token is malformed or expired.
 */
export class InvalidTokenError extends HttpException {
    /**
     * Constructor for {@link InvalidTokenError}.
     * @param token The token.
     * @param cause The cause of the error.
     */
    public constructor(token?: string, cause?: unknown) {
        if (token) {
            super(`the token "${token}" is malformed or expired`, HttpStatus.UNAUTHORIZED, { cause: cause });
        } else {
            super('the token is malformed or expired', HttpStatus.UNAUTHORIZED, { cause: cause });
        }
    }
}

import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Error thrown when a verification token is malformed or expired.
 */
export class InvalidVerificationTokenError extends HttpException {
    /**
     * Constructor for {@link InvalidVerificationTokenError}.
     * @param token The token.
     * @param cause The cause of the error.
     */
    public constructor(token: string, cause?: unknown) {
        super(`the token "${token}" is malformed or expired`, HttpStatus.UNAUTHORIZED, { cause: cause });
    }
}

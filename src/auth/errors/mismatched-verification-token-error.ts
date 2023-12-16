import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * An error thrown when trying to verify an account using a token for another account or a previous email.
 */
export class MismatchedVerificationTokenError extends HttpException {
    /**
     * Constructor for {@link MismatchedVerificationTokenError}.
     */
    public constructor() {
        super(
            'the verification token is not associated to the specified account or the account email changed',
            HttpStatus.FORBIDDEN,
        );
    }
}

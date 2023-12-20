import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Error thrown when the email or password provided do not belong to any account.
 */
export class WrongEmailOrPasswordError extends HttpException {
    /**
     * Constructor for {@link WrongEmailOrPasswordError}.
     */
    public constructor() {
        super('the email or the password provided is wrong', HttpStatus.UNAUTHORIZED);
    }
}

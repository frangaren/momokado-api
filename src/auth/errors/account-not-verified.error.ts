import { Account } from '@momokado/auth/models/account.model';
import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * An error thrown when trying to sign in in an account that is not verified.
 */
export class AccountNotVerifiedError extends HttpException {
    /**
     * Constructor for {@link AccountNotVerifiedError}.
     */
    public constructor(account: Account) {
        super(`the account with id "${account.id}" is not verified`, HttpStatus.FORBIDDEN);
    }
}

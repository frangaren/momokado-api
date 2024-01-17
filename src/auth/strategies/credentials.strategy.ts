import { AccountNotVerifiedError } from '@momokado/auth/errors/account-not-verified.error';
import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';

/**
 * Authenticates a user using email and password.
 */
@Injectable()
export class CredentialsStrategy extends PassportStrategy(Strategy, 'credentials') {
    /**
     * Constructor for {@link CredentialsStrategy}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(@Inject(AccountService) private readonly accountService: AccountService) {
        super({
            usernameField: 'credentials[]email',
            passwordField: 'credentials[]password',
        });
    }

    /**
     * Validates the email and password and authenticates them if correct.
     * @param email An email.
     * @param password A password.
     * @returns The account associated with that email and password.
     */
    public async validate(email: string, password: string): Promise<Account> {
        const account = await this.accountService.authenticate(email, password);

        if (!account.isVerified) {
            throw new AccountNotVerifiedError(account);
        }

        return account;
    }
}

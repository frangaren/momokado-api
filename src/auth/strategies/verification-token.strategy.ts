import { MismatchedVerificationTokenError } from '@momokado/auth/errors/mismatched-verification-token-error';
import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { IVerificationTokenService } from '@momokado/auth/services/verification-token.service';
import { InvalidTokenError } from '@momokado/framework/token/errors/invalid-token.error';
import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

/**
 * Strategy to authenticate and endpoint using a verification token.
 */
@Injectable()
export class VerificationTokenStrategy extends PassportStrategy(Strategy, 'verification-token') {
    /**
     * Constructor for {@link VerificationTokenStrategy}.
     * @param verificationTokenService An instance of {@link IVerificationTokenService}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(
        @Inject(IVerificationTokenService) private readonly verificationTokenService: IVerificationTokenService,
        @Inject(AccountService) private readonly accountService: AccountService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: verificationTokenService.getSecret(),
            jsonWebTokenOptions: verificationTokenService.getVerifyOptions(),
            passReqToCallback: true,
        });
    }

    /**
     * Validates the payload of the token.
     * @param rawPayload The raw payload of the token.
     * @returns The account associated with the token.
     */
    public async validate(request: Request, rawPayload: unknown): Promise<Account> {
        let payload;
        try {
            payload = await this.verificationTokenService.validatePayload(rawPayload);
        } catch (error) {
            throw new InvalidTokenError(undefined, error);
        }

        if (parseInt(request.params['accountId']!) !== payload.accountId) throw new MismatchedVerificationTokenError();

        const account = await this.accountService.get(payload.accountId);
        if (!account) throw new InvalidTokenError(undefined);
        if (account.email !== payload.email) throw new MismatchedVerificationTokenError();

        return account;
    }
}

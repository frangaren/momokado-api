import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { IRecoverTokenService } from '@momokado/auth/services/recover-token.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { InvalidTokenError } from '@momokado/framework/token/errors/invalid-token.error';
import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

/**
 * Strategy to authenticate and endpoint using a recover token.
 */
@Injectable()
export class RecoverTokenStrategy extends PassportStrategy(Strategy, 'recover-token') {
    /**
     * Constructor for {@link RecoverToken}.
     * @param config An instance of {@link IConfig}.
     * @param recoverTokenService An instance of {@link IRecoverTokenService}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(
        @Inject(IConfig) config: IConfig,
        @Inject(IRecoverTokenService) private readonly recoverTokenService: IRecoverTokenService,
        @Inject(AccountService) private readonly accountService: AccountService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: recoverTokenService.getSecret(),
            jsonWebTokenOptions: recoverTokenService.getVerifyOptions(),
        });
    }

    /**
     * Validates the payload of the token.
     * @param rawPayload The raw payload of the token.
     * @returns The account associated with the token.
     */
    public async validate(rawPayload: unknown): Promise<Account> {
        let payload;
        try {
            payload = await this.recoverTokenService.validatePayload(rawPayload);
        } catch (error) {
            throw new InvalidTokenError(undefined, error);
        }

        const account = await this.accountService.get(payload.accountId);
        if (!account) throw new InvalidTokenError(undefined);

        return account;
    }
}

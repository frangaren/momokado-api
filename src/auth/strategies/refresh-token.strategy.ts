import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { IRefreshTokenService } from '@momokado/auth/services/refresh-token.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { InvalidTokenError } from '@momokado/framework/token/errors/invalid-token.error';
import { extractJwtFromCookie } from '@momokado/framework/util/passport';
import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';

/**
 * Strategy to authenticate and endpoint using an access token.
 */
@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'refresh-token') {
    /**
     * Constructor for {@link RefreshTokenStrategy}.
     * @param config An instance of {@link IConfig}.
     * @param refreshTokenService An instance of {@link IRefreshTokenService}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(
        @Inject(IConfig) config: IConfig,
        @Inject(IRefreshTokenService) private readonly refreshTokenService: IRefreshTokenService,
        @Inject(AccountService) private readonly accountService: AccountService,
    ) {
        super({
            jwtFromRequest: extractJwtFromCookie(config.momokado.refreshToken.cookieName),
            secretOrKey: refreshTokenService.getSecret(),
            jsonWebTokenOptions: refreshTokenService.getVerifyOptions(),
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
            payload = await this.refreshTokenService.validatePayload(rawPayload);
        } catch (error) {
            throw new InvalidTokenError(undefined, error);
        }

        const account = await this.accountService.get(payload.accountId);
        if (!account) throw new InvalidTokenError(undefined);

        return account;
    }
}

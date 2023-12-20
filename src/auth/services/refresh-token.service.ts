import { RefreshTokenPayload } from '@momokado/auth/dtos/refresh-token-payload.dto';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { TokenService } from '@momokado/framework/token/abstract.token-service';
import { ITokenService } from '@momokado/framework/token/token-service.protocol';

/**
 * A service that creates and verifies account refresh tokens.
 */
export interface IRefreshTokenService extends ITokenService<RefreshTokenPayload> {}

export const IRefreshTokenService = Symbol('IRefreshTokenService');

/**
 * Creates the refresh token service.
 * @param config The configuration of the app.
 * @returns The refresh token service.
 */
export function createRefreshTokenService(config: IConfig): IRefreshTokenService {
    return new TokenService({
        payloadType: RefreshTokenPayload,
        secret: config.momokado.refreshToken.secret,
        lifetime: config.momokado.refreshToken.lifetime,
        getSubject(payload) {
            return payload.accountId.toString();
        },
    });
}

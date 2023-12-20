import { AccessTokenPayload } from '@momokado/auth/dtos/access-token-payload.dto';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { TokenService } from '@momokado/framework/token/abstract.token-service';
import { ITokenService } from '@momokado/framework/token/token-service.protocol';

/**
 * A service that creates and verifies account access tokens.
 */
export interface IAccessTokenService extends ITokenService<AccessTokenPayload> {}

export const IAccessTokenService = Symbol('IAccessTokenService');

/**
 * Creates the access token service.
 * @param config The configuration of the app.
 * @returns The access token service.
 */
export function createAccessTokenService(config: IConfig): IAccessTokenService {
    return new TokenService({
        payloadType: AccessTokenPayload,
        secret: config.momokado.accessToken.secret,
        lifetime: config.momokado.accessToken.lifetime,
        getSubject(payload) {
            return payload.accountId.toString();
        },
    });
}

import { RecoverTokenPayload } from '@momokado/auth/dtos/recover-token-payload.dto';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { TokenService } from '@momokado/framework/token/abstract.token-service';
import { ITokenService } from '@momokado/framework/token/token-service.protocol';

/**
 * A service that creates and verifies account recover tokens.
 */
export interface IRecoverTokenService extends ITokenService<RecoverTokenPayload> {}

export const IRecoverTokenService = Symbol('IRecoverTokenService');

/**
 * Creates the recover token service.
 * @param config The configuration of the app.
 * @returns The recover token service.
 */
export function createRecoverTokenService(config: IConfig): IRecoverTokenService {
    return new TokenService({
        payloadType: RecoverTokenPayload,
        secret: config.momokado.recoverToken.secret,
        lifetime: config.momokado.recoverToken.lifetime,
        getSubject(payload) {
            return payload.accountId.toString();
        },
    });
}

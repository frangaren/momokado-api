import { VerificationTokenPayload } from '@momokado/auth/dtos/verification-token-payload.dto';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { TokenService } from '@momokado/framework/token/abstract.token-service';
import { ITokenService } from '@momokado/framework/token/token-service.protocol';

/**
 * A service that creates and verifies account verification tokens.
 */
export interface IVerificationTokenService extends ITokenService<VerificationTokenPayload> {}

export const IVerificationTokenService = Symbol('IVerificationTokenService');

/**
 * Creates the verification token service.
 * @param config The configuration of the app.
 * @returns The verification token service.
 */
export function createVerificationTokenService(config: IConfig): IVerificationTokenService {
    return new TokenService({
        payloadType: VerificationTokenPayload,
        secret: config.momokado.verificationToken.secret,
        lifetime: config.momokado.verificationToken.lifetime,
        getSubject(payload) {
            return payload.accountId.toString();
        },
    });
}

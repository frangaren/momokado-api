import {
    VerificationToken,
    VerificationTokenPayload,
    validateVerificationTokenPayload,
} from '@momokado/auth/verification-token/dtos/verification-token.dto';
import { InvalidVerificationTokenError } from '@momokado/auth/verification-token/errors/invalid-verification-token.error';
import { IConfig } from '@momokado/framework/config/config.protocol';
import jwt from '@momokado/framework/util/jwt';
import { Inject, Injectable } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { Duration } from 'luxon';

/**
 * A service that creates and verifies account verification tokens.
 */
export interface IVerificationTokenService {
    /**
     * Creates a verification token.
     * @param payload The payload of a verification token.
     * @returns A verfication token for the account provided.
     */
    create(payload: VerificationTokenPayload): Promise<VerificationToken>;

    /**
     * Verifies a verification token and returns its payload (the id and email of the associated account).
     * @param token The token to verify.
     * @returns The payload of the token.
     * @throws An {@link InvalidVerificationTokenError} if the token is not valid or it is expired.
     */
    verify(token: VerificationToken): Promise<VerificationTokenPayload>;

    /**
     * Gets the lifetime of a verification token.
     * @returns The duration of a verification token.
     */
    getLifetime(): Duration;
}

export const IVerificationTokenService = Symbol('IVerificationTokenService');

/**
 * An implementation of a service that creates and verifies account verification tokens.
 */
@Injectable()
export class VerificationTokenService implements IVerificationTokenService {
    /**
     * Constructor for {@link VerificationTokenService}.
     * @param config An instance of {@link IConfig}.
     */
    public constructor(@Inject(IConfig) private readonly config: IConfig) {}

    public async create(payload: VerificationTokenPayload): Promise<VerificationToken> {
        const secret = this.config.momokado.verification.secret;
        const lifetime = this.config.momokado.verification.lifetime;
        const subject = payload.accountId.toString();
        const plainPayload = instanceToPlain(payload);
        const token = await jwt.sign(plainPayload, secret, { expiresIn: lifetime.as('seconds'), subject });
        return token;
    }

    public async verify(token: VerificationToken): Promise<VerificationTokenPayload> {
        const secret = this.config.momokado.verification.secret;
        let payload: VerificationTokenPayload;
        try {
            const plainPayload = await jwt.verify(token, secret);
            payload = await validateVerificationTokenPayload(plainPayload);
        } catch (error) {
            throw new InvalidVerificationTokenError(token, error);
        }
        return payload;
    }

    public getLifetime(): Duration {
        return this.config.momokado.verification.lifetime;
    }
}

import { Token, TokenPayload } from '@momokado/framework/token/dtos/token.dto';
import { InvalidTokenError } from '@momokado/framework/token/errors/invalid-token.error';
import { ITokenService } from '@momokado/framework/token/token-service.protocol';
import { DtoValidator, createDtoValidator } from '@momokado/framework/util/dto';
import jwt from '@momokado/framework/util/jwt';
import { Constructor } from '@momokado/framework/util/types/constructor';
import { Injectable } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { SignOptions, VerifyOptions } from 'jsonwebtoken';
import { Duration } from 'luxon';

/**
 * An implementation of {@link ITokenService}.
 */
@Injectable()
export class TokenService<P extends TokenPayload> implements ITokenService<P> {
    /**
     * The parameters of the token service.
     */
    protected params: TokenServiceParams<P>;

    /**
     * A function tha validates a payload.
     */
    public validatePayload: DtoValidator<P>;

    /**
     * Constructor for {@link TokenService}.
     * @param params The params of the service.
     */
    public constructor(params: TokenServiceParams<P>) {
        this.validatePayload = createDtoValidator(params.payloadType);

        this.params = params;
    }

    public async sign(payload: P): Promise<Token> {
        const secret = this.getSecret();
        const options = this.getSignOptions(payload);

        const plainPayload = instanceToPlain(payload);

        const token = await jwt.sign(plainPayload, secret, options);

        return token;
    }

    public async verify(token: Token): Promise<P> {
        const secret = this.getSecret();
        const options = this.getVerifyOptions();

        let payload: P;
        try {
            const plainPayload = await jwt.verify(token, secret, options);
            payload = await this.validatePayload(plainPayload);
        } catch (error) {
            throw new InvalidTokenError(token, error);
        }

        return payload;
    }

    public getSecret(): string {
        return this.params.secret;
    }

    public getLifetime(): Duration | undefined {
        return this.params.lifetime;
    }

    public getVerifyOptions(): VerifyOptions | undefined {
        return undefined;
    }

    public getSignOptions(payload?: P | undefined): SignOptions | undefined {
        const lifetime = this.params.lifetime;
        const expiresIn = lifetime?.as('seconds');

        let subject = undefined;
        if (payload) subject = this.params.getSubject?.(payload);

        return { expiresIn, subject };
    }
}

/**
 * The params used to create a {@link TokenService}.
 */
export interface TokenServiceParams<P extends TokenPayload> {
    payloadType: Constructor<P>;
    secret: string;
    lifetime?: Duration;
    getSubject?: (payload: P) => string | undefined;
}

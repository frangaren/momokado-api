import { Account } from '@momokado/auth/account/account.model';
import { createDtoValidator } from '@momokado/framework/util/dto';
import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * A verification token.
 */
export type VerificationToken = string;

/**
 * The information stored in a verification token.
 */
export class VerificationTokenPayload {
    /**
     * The id of the account associated to the token.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public accountId!: number;

    /**
     * The email of the account associated to the token.
     */
    @Expose()
    @IsEmail()
    @IsNotEmpty()
    public email!: string;

    /**
     * Creates a verifiaction token payload for an account.
     * @param account An account.
     * @returns The verification token payload for the account provided.
     */
    public static for(account: Account): VerificationTokenPayload {
        const payload = new VerificationTokenPayload({
            accountId: account.id,
            email: account.email,
        });
        return payload;
    }

    /**
     * Constructor for {@link VerificationTokenPayload}.
     * @param args The arguments for the generated payload.
     */
    public constructor(args?: VerificationTokenPayload) {
        this.accountId = args?.accountId!;
        this.email = args?.email!;
    }
}

/**
 * Validates a verification token payload.
 */
export const validateVerificationTokenPayload = createDtoValidator(VerificationTokenPayload);

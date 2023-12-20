import { Account } from '@momokado/auth/models/account.model';
import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsNumber } from 'class-validator';

/**
 * The payload stored in a verification token.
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
        const payload = new VerificationTokenPayload();
        payload.accountId = account.id;
        payload.email = account.email;
        return payload;
    }
}

import { Account } from '@momokado/auth/models/account.model';
import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

/**
 * The payload stored in a refresh token.
 */
export class RefreshTokenPayload {
    /**
     * The id of the account associated to the token.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public accountId!: number;

    /**
     * Creates a refresh token payload for an account.
     * @param account An account.
     * @returns The refresh token payload for the account provided.
     */
    public static for(account: Account): RefreshTokenPayload {
        const payload = new RefreshTokenPayload();
        payload.accountId = account.id;
        return payload;
    }
}

import { Account } from '@momokado/auth/models/account.model';
import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

/**
 * The payload stored in an access token.
 */
export class AccessTokenPayload {
    /**
     * The id of the account associated to the token.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public accountId!: number;

    /**
     * Creates an access token payload for an account.
     * @param account An account.
     * @returns The access token payload for the account provided.
     */
    public static for(account: Account): AccessTokenPayload {
        const payload = new AccessTokenPayload();
        payload.accountId = account.id;
        return payload;
    }
}

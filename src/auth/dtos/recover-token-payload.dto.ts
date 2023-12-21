import { Account } from '@momokado/auth/models/account.model';
import { Expose } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

/**
 * The payload stored in an recover token.
 */
export class RecoverTokenPayload {
    /**
     * The id of the account associated to the token.
     */
    @Expose()
    @IsNumber()
    @IsNotEmpty()
    public accountId!: number;

    /**
     * Creates a recover token payload for an account.
     * @param account An account.
     * @returns The recover token payload for the account provided.
     */
    public static for(account: Account): RecoverTokenPayload {
        const payload = new RecoverTokenPayload();
        payload.accountId = account.id;
        return payload;
    }
}

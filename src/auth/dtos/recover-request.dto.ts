import { Expose } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

/**
 * A request to recover an account.
 */
export class RecoverRequest {
    /**
     * The new password for the account.
     */
    @Expose()
    @IsNotEmpty()
    public password!: string;
}

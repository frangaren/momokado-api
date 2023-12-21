import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty } from 'class-validator';

/**
 * A request to recover an account.
 */
export class RecoverRequestRequest {
    /**
     * The email for account to recover.
     */
    @Expose()
    @IsEmail()
    @IsNotEmpty()
    public email!: string;
}

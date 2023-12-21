import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty } from 'class-validator';

/**
 * The credentials to sign in.
 */
export class Credentials {
    /**
     * The email of the account.
     */
    @Expose()
    @IsEmail()
    @IsNotEmpty()
    public email!: string;

    /**
     * The password of the account.
     */
    @Expose()
    @IsNotEmpty()
    public password!: string;
}

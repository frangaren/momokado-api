import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty } from 'class-validator';

/**
 * A request to sign in.
 */
export class SignInRequest {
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

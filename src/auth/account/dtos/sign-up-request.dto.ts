import { Expose } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsStrongPassword } from 'class-validator';

/**
 * A request to sign up.
 */
export class SignUpRequest {
    /**
     * The email for the new account.
     */
    @Expose()
    @IsEmail()
    @IsNotEmpty()
    public email!: string;

    /**
     * The password for the new account.
     */
    @Expose()
    @IsStrongPassword()
    @IsNotEmpty()
    public password!: string;
}

import { IsEmail, IsNotEmpty, IsStrongPassword } from 'class-validator';

/**
 * A request to sign up.
 */
export class SignUpRequest {
    /**
     * The email for the new account.
     */
    @IsEmail()
    @IsNotEmpty()
    public email!: string;

    /**
     * The password for the new account.
     */
    @IsStrongPassword()
    @IsNotEmpty()
    public password!: string;
}

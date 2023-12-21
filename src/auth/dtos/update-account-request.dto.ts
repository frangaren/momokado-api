import { Credentials } from '@momokado/auth/dtos/credentials.dto';
import { Expose, Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsStrongPassword, ValidateNested } from 'class-validator';

/**
 * A request to update an account.
 */
export class UpdateAccountRequest {
    /**
     * The credentials of the account.
     */
    @Expose()
    @ValidateNested()
    @Type(() => Credentials)
    @IsNotEmpty()
    public credentials!: Credentials;

    /**
     * The email of the account.
     */
    @Expose()
    @IsEmail()
    public email!: string;

    /**
     * The password of the account.
     */
    @Expose()
    @IsStrongPassword()
    public password!: string;
}

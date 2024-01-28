import { Credentials } from '@momokado/auth/dtos/credentials.dto';
import { Expose, Type } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsStrongPassword, ValidateNested } from 'class-validator';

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
    @IsOptional()
    @IsEmail()
    public email!: string;

    /**
     * The password of the account.
     */
    @Expose()
    @IsOptional()
    @IsStrongPassword()
    public password!: string;
}

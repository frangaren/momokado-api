import { Credentials } from '@momokado/auth/dtos/credentials.dto';
import { Expose, Type } from 'class-transformer';
import { IsNotEmpty, ValidateNested } from 'class-validator';

/**
 * A request to sign in.
 */
export class SignInRequest {
    /**
     * The credentials of the account.
     */
    @Expose()
    @ValidateNested()
    @Type(() => Credentials)
    @IsNotEmpty()
    public credentials!: Credentials;
}

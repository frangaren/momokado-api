import { Exclude, Expose } from 'class-transformer';
import { IsEmpty, IsJWT, IsNotEmpty } from 'class-validator';

/**
 * A request to verify an account.
 */
export class VerifyRequest {
    /**
     * The account id.
     */
    @Exclude()
    @IsEmpty()
    public accountId!: number;

    /**
     * The verification token.
     */
    @Expose()
    @IsJWT()
    @IsNotEmpty()
    public token!: string;
}

import { Expose } from 'class-transformer';
import { IsJWT, IsNotEmpty } from 'class-validator';

/**
 * A request to verify an account.
 */
export class VerifyRequest {
    /**
     * The verification token.
     */
    @Expose()
    @IsJWT()
    @IsNotEmpty()
    public token!: string;
}

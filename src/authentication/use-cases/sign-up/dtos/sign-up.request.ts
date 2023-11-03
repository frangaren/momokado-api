import { UseCaseRequest } from '@momokado/domain-driven-design/application/use-case/use-case-request.dto';
import { IsEmail, IsNotEmpty, IsStrongPassword } from 'class-validator';

/**
 * A request for the sign up use case.
 */
export class SignUpRequest implements UseCaseRequest {
    /**
     * The email for the new user.
     */
    @IsEmail()
    @IsNotEmpty()
    public email!: string;

    /**
     * The password for the new user.
     */
    @IsStrongPassword()
    @IsNotEmpty()
    public password!: string;
}

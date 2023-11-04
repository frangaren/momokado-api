import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.request';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import {
    EmailAlreadyExistsError,
    SignUp,
} from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { HttpErrorByCode } from '@nestjs/common/utils/http-error-by-code.util';

/**
 * The controller for account sign up.
 */
@Controller('/api/1/authentication/accounts')
export class SignUpController {
    /**
     * Constructor for {@link SignUpController}.
     * @param signUp Sign up use case.
     */
    public constructor(private readonly signUp: SignUp) {}

    @Post()
    public async execute(
        @Body() request: SignUpRequest,
    ): Promise<SignUpResponse> {
        try {
            return await this.signUp.execute(request);
        } catch (error) {
            if (error instanceof EmailAlreadyExistsError) {
                throw new HttpErrorByCode[HttpStatus.CONFLICT]();
            }
            throw error;
        }
    }
}

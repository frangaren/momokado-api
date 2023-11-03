import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.request';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import { SignUp } from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { Body, Controller, Post } from '@nestjs/common';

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
    public execute(@Body() request: SignUpRequest): Promise<SignUpResponse> {
        return this.signUp.execute(request);
    }
}

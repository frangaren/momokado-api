import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up-response.dto';
import { UseCase } from '@momokado/domain-driven-design/application/use-case';
import { Body, Controller, Inject, Post } from '@nestjs/common';

/**
 * The controller for account sign up.
 */
@Controller('/api/1/authentication/accounts')
export class SignUpController {
    /**
     * Constructor for {@link SignUpController}.
     * @param signUp Sign up use case.
     */
    public constructor(
        @Inject(UseCase(SignUpRequest, SignUpResponse))
        private readonly signUp: UseCase<SignUpRequest, SignUpResponse>,
    ) {}

    @Post()
    public execute(@Body() request: SignUpRequest): Promise<SignUpResponse> {
        return this.signUp.execute(request);
    }
}

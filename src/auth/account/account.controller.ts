import { AccountService } from '@momokado/auth/account/account.service';
import { SignUpRequest } from '@momokado/auth/account/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/account/dtos/sign-up-response.dto';
import { VerifyRequest } from '@momokado/auth/account/dtos/verify-request.dto';
import { VerifyResponse } from '@momokado/auth/account/dtos/verify-response.dto';
import { Body, Controller, HttpCode, HttpStatus, Param, Post, Version } from '@nestjs/common';

/**
 * The controller for accounts.
 */
@Controller('auth/accounts')
export class AccountController {
    /**
     * Constructor for {@link AccountController}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(private accountService: AccountService) {}

    /**
     * Signs up a new account.
     * @param request An account sign up request.
     * @returns An account sign up response.
     */
    @Post()
    @Version('1')
    public async signUp(@Body() request: SignUpRequest): Promise<SignUpResponse> {
        const response = await this.accountService.signUp(request);
        return response;
    }

    @Post('/:accountId/verifications')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public async verify(
        @Param('accountId') accountId: number,
        @Body() request: VerifyRequest,
    ): Promise<VerifyResponse> {
        request.accountId = accountId;
        const response = await this.accountService.verify(request);
        return response;
    }
}

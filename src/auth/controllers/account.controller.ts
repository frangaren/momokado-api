import { SignUpRequest } from '@momokado/auth/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { VerifyResponse } from '@momokado/auth/dtos/verify-response.dto';
import { VerificationAuthGuard } from '@momokado/auth/guards/verification-token.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { Body, Controller, HttpCode, HttpStatus, Inject, Post, Req, UseGuards, Version } from '@nestjs/common';
import { Request } from 'express';

/**
 * The controller for accounts.
 */
@Controller('auth/accounts')
export class AccountController {
    /**
     * Constructor for {@link AccountController}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(@Inject(AccountService) private accountService: AccountService) {}

    /**
     * Signs up a new account.
     * @param request An account sign up request.
     * @returns An account sign up response.
     */
    @Post()
    @Version('1')
    public async signUp(@Body() request: SignUpRequest): Promise<SignUpResponse> {
        const newAccount = await this.accountService.signUp(request.email, request.password);

        const response = {
            id: newAccount.id,
        };
        return response;
    }

    /**
     * Verifies an account.
     * @param request The HTTP request.
     * @returns An account verification response.
     */
    @UseGuards(VerificationAuthGuard)
    @Post('/:accountId/verifications')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public async verify(@Req() request: Request): Promise<VerifyResponse> {
        const account = request.user as Account;
        const verifiedAccount = await this.accountService.verify(account);

        const response = {
            accountId: verifiedAccount.id,
        };
        return response;
    }
}

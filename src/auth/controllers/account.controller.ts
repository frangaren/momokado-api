import { SignUpRequest } from '@momokado/auth/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { VerifyResponse } from '@momokado/auth/dtos/verify-response.dto';
import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { RefreshGuard } from '@momokado/auth/guards/refresh.auth-guard';
import { SignInAuthGuard } from '@momokado/auth/guards/sign-in.auth-guard';
import { VerificationGuard } from '@momokado/auth/guards/verification.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import {
    Body,
    Controller,
    Delete,
    HttpCode,
    HttpStatus,
    Inject,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
    Version,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * The controller for accounts.
 */
@Controller('auth')
export class AccountController {
    /**
     * Constructor for {@link AccountController}.
     * @param accountService An instance of {@link AccountService}.
     */
    public constructor(
        @Inject(AccountService) private readonly accountService: AccountService,
        @Inject(IConfig) private readonly config: IConfig,
    ) {}

    /**
     * Signs up a new account.
     * @param request An account sign up request.
     * @returns An account sign up response.
     */
    @Post('/accounts')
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
    @UseGuards(VerificationGuard)
    @Post('/accounts/:accountId/verifications')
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

    /**
     * Signs a user in.
     * @param request The Express request.
     * @param response The Express response.
     * @returns A sign in response.
     */
    @UseGuards(SignInAuthGuard)
    @Post('/sessions')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public async signIn(@Req() request: Request, @Res() response: Response): Promise<void> {
        const account = request.user as Account;
        const { accessToken, refreshToken } = await this.accountService.signIn(account);

        response.cookie(this.config.momokado.accessToken.cookieName, accessToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.cookie(this.config.momokado.refreshToken.cookieName, refreshToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.json({
            accountId: account.id,
        });
    }

    /**
     * Refreshes a session.
     * @param request The Express request.
     * @param response The Express response.
     * @returns A refresh response.
     */
    @UseGuards(RefreshGuard)
    @Put('/sessions')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public async refresh(@Req() request: Request, @Res() response: Response): Promise<void> {
        const account = request.user as Account;
        const { accessToken, refreshToken } = await this.accountService.refresh(account);

        response.cookie(this.config.momokado.accessToken.cookieName, accessToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.cookie(this.config.momokado.refreshToken.cookieName, refreshToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.json({
            accountId: account.id,
        });
    }

    /**
     * Signs outs of a session.
     * @param request The Express request.
     * @param response The Express response.
     * @returns A refresh response.
     */
    @UseGuards(AccessGuard)
    @Delete('/sessions')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public signOut(@Req() request: Request, @Res() response: Response): void {
        const account = request.user as Account;

        response.clearCookie(this.config.momokado.accessToken.cookieName, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.clearCookie(this.config.momokado.refreshToken.cookieName, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
        });

        response.json({
            accountId: account.id,
        });
    }
}

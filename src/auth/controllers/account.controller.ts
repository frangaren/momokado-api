import { Log } from '@algoan/nestjs-logging-interceptor';
import { RecoverRequestRequest } from '@momokado/auth/dtos/recover-reqeuest-request.dto';
import { RecoverRequestResponse } from '@momokado/auth/dtos/recover-request-response.dto';
import { RecoverRequest } from '@momokado/auth/dtos/recover-request.dto';
import { RecoverResponse } from '@momokado/auth/dtos/recover-response.dto';
import { RetrieveAccountResponse } from '@momokado/auth/dtos/retrieve-account-response.dto';
import { SignUpRequest } from '@momokado/auth/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { UpdateAccountRequest } from '@momokado/auth/dtos/update-account-request.dto';
import { UpdateAccountResponse } from '@momokado/auth/dtos/update-account-response.dto';
import { VerifyResponse } from '@momokado/auth/dtos/verify-response.dto';
import { AccessGuard } from '@momokado/auth/guards/access.auth-guard';
import { CredentialsGuard } from '@momokado/auth/guards/credentials.auth-guard';
import { RecoverGuard } from '@momokado/auth/guards/recover.auth-guard';
import { RefreshGuard } from '@momokado/auth/guards/refresh.auth-guard';
import { VerificationGuard } from '@momokado/auth/guards/verification.auth-guard';
import { Account } from '@momokado/auth/models/account.model';
import { AccountService } from '@momokado/auth/services/account.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import {
    Body,
    Controller,
    Delete,
    ForbiddenException,
    Get,
    HttpCode,
    HttpStatus,
    Inject,
    Param,
    Patch,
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
    @Log({
        mask: {
            request: ['password'],
        },
    })
    public async signUp(@Body() request: SignUpRequest): Promise<SignUpResponse> {
        const newAccount = await this.accountService.signUp(request.email, request.password);

        const response = {
            id: newAccount.id,
        };
        return response;
    }

    /**
     * Retrieves an account specified by the id.
     * @param accountId The id of the account to retrieve.
     * @param request The express request.
     * @returns The response of the account retrieval.
     */
    @UseGuards(AccessGuard)
    @Get('/accounts/:accountId')
    @Version('1')
    public retrieve(@Param('accountId') accountId: number, @Req() request: Request): RetrieveAccountResponse {
        const account = request.user! as Account;

        if (account.id !== accountId) {
            throw new ForbiddenException();
        }

        const response = {
            id: account.id,
            email: account.email,
            isVerified: account.isVerified,
        };
        return response;
    }

    /**
     * Updates an account.
     * @param accountId The id of the account to update.
     * @param request The express request.
     * @param requestDto The update request.
     * @returns The update response.
     */
    @UseGuards(CredentialsGuard)
    @Patch('/accounts/:accountId')
    @Version('1')
    @Log({
        mask: {
            request: ['password', 'credentials.password'],
        },
    })
    public async update(
        @Param('accountId') accountId: number,
        @Req() request: Request,
        @Body() requestDto: UpdateAccountRequest,
    ): Promise<UpdateAccountResponse> {
        const account = request.user! as Account;

        if (account.id !== accountId) {
            throw new ForbiddenException();
        }

        const updatedAccount = await this.accountService.update(account, {
            email: requestDto.email,
            password: requestDto.password,
        });

        const response = {
            id: updatedAccount.id,
        };
        return response;
    }

    /**
     * Verifies an account.
     * @param request The HTTP request.
     * @returns An account verification response.
     */
    @UseGuards(VerificationGuard)
    @Post('/accounts/verifications')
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
    @UseGuards(CredentialsGuard)
    @Post('/sessions')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    @Log({
        mask: {
            request: ['credentials.password'],
        },
    })
    public async signIn(@Req() request: Request, @Res() response: Response): Promise<void> {
        const account = request.user as Account;
        const { accessToken, refreshToken } = await this.accountService.signIn(account);

        response.cookie(this.config.momokado.accessToken.cookieName, accessToken, {
            maxAge: this.config.momokado.accessToken.lifetime.as('milliseconds'),
            httpOnly: true,
            sameSite: 'lax',
        });

        response.cookie(this.config.momokado.refreshToken.cookieName, refreshToken, {
            maxAge: this.config.momokado.refreshToken.lifetime.as('milliseconds'),
            httpOnly: true,
            sameSite: 'lax',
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
    public async refresh(@Req() request: Request, @Res() response: Response): Promise<void> {
        const account = request.user as Account;
        const { accessToken, refreshToken } = await this.accountService.refresh(account);

        response.cookie(this.config.momokado.accessToken.cookieName, accessToken, {
            maxAge: this.config.momokado.accessToken.lifetime.as('milliseconds'),
            httpOnly: true,
            sameSite: 'lax',
        });

        response.cookie(this.config.momokado.refreshToken.cookieName, refreshToken, {
            maxAge: this.config.momokado.refreshToken.lifetime.as('milliseconds'),
            httpOnly: true,
            sameSite: 'lax',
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
    public signOut(@Req() request: Request, @Res() response: Response): void {
        const account = request.user as Account;

        response.clearCookie(this.config.momokado.accessToken.cookieName, {});

        response.clearCookie(this.config.momokado.refreshToken.cookieName, {});

        response.json({
            accountId: account.id,
        });
    }

    /**
     * Requests a recover of an account.
     * @param request The recover request request.
     * @returns The recover request response.
     */
    @Post('/recover-requests')
    @Version('1')
    @HttpCode(HttpStatus.OK)
    public async requestRecover(@Body() request: RecoverRequestRequest): Promise<RecoverRequestResponse> {
        await this.accountService.requestRecover(request.email);
        return {};
    }

    /**
     * Requests a recover of an account.
     * @param request The recover request.
     * @returns The recover response.
     */
    @UseGuards(RecoverGuard)
    @Put('/recover-requests')
    @Version('1')
    public async recover(@Req() request: Request, @Body() requestDto: RecoverRequest): Promise<RecoverResponse> {
        const account = request.user as Account;

        const updatedAccount = await this.accountService.recover(account, requestDto.password);

        return {
            accountId: updatedAccount.id,
        };
    }
}

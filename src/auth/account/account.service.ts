import { UrlBuilder } from '@innova2/url-builder';
import { Account } from '@momokado/auth/account/account.model';
import { IAccountRepository } from '@momokado/auth/account/account.repository';
import { SignUpRequest } from '@momokado/auth/account/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/account/dtos/sign-up-response.dto';
import { VerifyRequest } from '@momokado/auth/account/dtos/verify-request.dto';
import { VerifyResponse } from '@momokado/auth/account/dtos/verify-response.dto';
import { MismatchedVerificationTokenError } from '@momokado/auth/account/errors/mismatched-verification-token-error';
import { VerificationTokenPayload } from '@momokado/auth/verification-token/dtos/verification-token.dto';
import { IVerificationTokenService } from '@momokado/auth/verification-token/verification-token.service';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { VIEW_PATHS } from '@momokado/views';
import { Inject, Injectable } from '@nestjs/common';

/**
 * The service responsible of managing accounts.
 */
@Injectable()
export class AccountService {
    /**
     * Constructor for {@link AccountService}.
     * @param config An instance of {@link IConfig}.
     * @param mailer An instance of {@link IMailer}.
     * @param accountRepository An instance of {@link IAccountRepository}.
     * @param verificationTokenService An instance of {@link IVerificationTokenService}.
     */
    public constructor(
        @Inject(IConfig) private readonly config: IConfig,
        @Inject(IMailer) private readonly mailer: IMailer,
        @Inject(IAccountRepository) private readonly accountRepository: IAccountRepository,
        @Inject(IVerificationTokenService) private readonly verificationTokenService: IVerificationTokenService,
    ) {}

    /**
     * Signs up a new account.
     * @param request A sign up request.
     * @returns A sign up response.
     */
    public async signUp(request: SignUpRequest): Promise<SignUpResponse> {
        const email = request.email.toLowerCase();
        const password = request.password;

        const existingAccount = await this.accountRepository.findByEmail(email);
        if (existingAccount) {
            await this.sendAlreadyExistingMailTo(existingAccount);
            return {
                id: existingAccount.id,
            };
        }

        const newAccount = await Account.signUp(email, password);
        newAccount.id = await this.accountRepository.save(newAccount);

        await this.sendVerificationMailTo(newAccount);

        return {
            id: newAccount.id,
        };
    }

    /**
     * Sends a verification mail to an account.
     * @param account The account which to send the verification mail.
     */
    protected async sendVerificationMailTo(account: Account): Promise<void> {
        const verificationLifetime = this.verificationTokenService.getLifetime().toHuman();
        const verificationUrl = await this.generateVerificationUrlFor(account);
        const mail = this.mailer
            .createMail()
            .to(account.email)
            .subject('Verify your Momokado account!')
            .template('auth/account/verify')
            .set('verificationLifetime', verificationLifetime)
            .set('verificationUrl', verificationUrl)
            .build();
        await this.mailer.send(mail);
    }

    /**
     * Generates the verification link for an account.
     * @param account An account.
     * @returns A verification link for the account provided.
     */
    protected async generateVerificationUrlFor(account: Account): Promise<string> {
        const tokenPayload = VerificationTokenPayload.for(account);
        const token = await this.verificationTokenService.create(tokenPayload);
        const url = UrlBuilder.createFromUrl(this.config.momokado.web.url).addPath(
            VIEW_PATHS.auth.account.verification,
        );
        const queryParams = url.getQueryParams();
        queryParams.add('verification_token', token);
        return url.toString();
    }

    protected async sendAlreadyExistingMailTo(account: Account): Promise<void> {
        const recoveryUrl = UrlBuilder.createFromUrl(this.config.momokado.web.url)
            .addPath(VIEW_PATHS.auth.account.recovery)
            .toString();
        const changePasswordUrl = UrlBuilder.createFromUrl(this.config.momokado.web.url)
            .addPath(VIEW_PATHS.auth.account.changePassword)
            .toString();
        const mail = this.mailer
            .createMail()
            .to(account.email)
            .subject('You already have a Momokado account')
            .template('auth/account/already-existing')
            .set('recoveryUrl', recoveryUrl)
            .set('changePasswordUrl', changePasswordUrl)
            .build();
        await this.mailer.send(mail);
    }

    public async verify(request: VerifyRequest): Promise<VerifyResponse> {
        const accountId = request.accountId;
        const token = request.token;

        const tokenPayload = await this.verificationTokenService.verify(token);

        if (tokenPayload.accountId !== accountId) {
            throw new MismatchedVerificationTokenError();
        }

        const account = await this.accountRepository.get(accountId);

        if (account.email !== tokenPayload.email) {
            throw new MismatchedVerificationTokenError();
        }

        account.verify();
        await this.accountRepository.save(account);

        return {
            accountId: accountId,
        };
    }
}

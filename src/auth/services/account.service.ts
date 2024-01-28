import { UrlBuilder } from '@innova2/url-builder';
import { AccessTokenPayload } from '@momokado/auth/dtos/access-token-payload.dto';
import { RecoverTokenPayload } from '@momokado/auth/dtos/recover-token-payload.dto';
import { RefreshTokenPayload } from '@momokado/auth/dtos/refresh-token-payload.dto';
import { VerificationTokenPayload } from '@momokado/auth/dtos/verification-token-payload.dto';
import { AccountNotVerifiedError } from '@momokado/auth/errors/account-not-verified.error';
import { WrongEmailOrPasswordError } from '@momokado/auth/errors/wrong-email-or-password.error';
import { Account } from '@momokado/auth/models/account.model';
import { IAccountRepository } from '@momokado/auth/repositories/account.repository';
import { IAccessTokenService } from '@momokado/auth/services/access-token.service';
import { IRecoverTokenService } from '@momokado/auth/services/recover-token.service';
import { IRefreshTokenService } from '@momokado/auth/services/refresh-token.service';
import { IVerificationTokenService } from '@momokado/auth/services/verification-token.service';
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
        @Inject(IAccessTokenService) private readonly accessTokenService: IAccessTokenService,
        @Inject(IRefreshTokenService) private readonly refreshTokenService: IRefreshTokenService,
        @Inject(IRecoverTokenService) private readonly recoverTokenService: IRecoverTokenService,
    ) {}

    /**
     * Signs up a new account.
     * @param request A sign up request.
     * @returns A sign up response.
     */
    public async signUp(email: string, password: string): Promise<Account> {
        const existingAccount = await this.accountRepository.findByEmail(email);
        if (existingAccount) {
            await this.sendAlreadyExistingMailTo(existingAccount);
            return existingAccount;
        }

        const newAccount = await Account.signUp(email, password);
        newAccount.id = await this.accountRepository.save(newAccount);

        await this.sendVerificationMailTo(newAccount);

        return newAccount;
    }

    /**
     * Sends a verification mail to an account.
     * @param account The account which to send the verification mail.
     */
    protected async sendVerificationMailTo(account: Account): Promise<void> {
        const verificationLifetime = this.verificationTokenService.getLifetime()?.toHuman();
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
        const token = await this.verificationTokenService.sign(tokenPayload);
        const url = UrlBuilder.createFromUrl(this.config.momokado.web.url).addPath(
            VIEW_PATHS.auth.account.completeVerification,
        );
        const queryParams = url.getQueryParams();
        queryParams.add(this.config.momokado.verificationToken.queryName, token);
        return url.toString();
    }

    /**
     * Sends a mail notifying about an already existing account.
     * @param account And account.
     */
    protected async sendAlreadyExistingMailTo(account: Account): Promise<void> {
        const recoverUrl = UrlBuilder.createFromUrl(this.config.momokado.web.url)
            .addPath(VIEW_PATHS.auth.account.recover)
            .toString();
        const changePasswordUrl = UrlBuilder.createFromUrl(this.config.momokado.web.url)
            .addPath(VIEW_PATHS.auth.account.changePassword)
            .toString();
        const mail = this.mailer
            .createMail()
            .to(account.email)
            .subject('You already have a Momokado account')
            .template('auth/account/already-existing')
            .set('recoverUrl', recoverUrl)
            .set('changePasswordUrl', changePasswordUrl)
            .build();
        await this.mailer.send(mail);
    }

    /**
     * Verifies the account provided.
     * @param account The account to verify.
     * @returns A verification response.
     */
    public async verify(account: Account): Promise<Account> {
        account.verify();

        await this.accountRepository.save(account);

        return account;
    }

    /**
     * Authenticates an account using email and password.
     * @param email An email.
     * @param password A password.
     * @returns An existing user with the provided email and password.
     * @throws An {@link WrongEmailOrPasswordError} if no user exists with that email-password combination.
     */
    public async authenticate(email: string, password: string): Promise<Account> {
        const account = await this.accountRepository.findByEmail(email);
        if (!account) {
            throw new WrongEmailOrPasswordError();
        }
        await account.authenticate(password);
        return account;
    }

    /**
     * Gets the account with the specified id.
     * @param id The id of the account.
     * @returns The account with {@link id} as id or `null`.
     */
    public async get(id: number): Promise<Account | null> {
        const account = await this.accountRepository.get(id);
        return account;
    }

    /**
     * Signs an account in.
     * @param account The account to sign in.
     * @returns The access and refresh tokens.
     */
    public async signIn(account: Account): Promise<{ accessToken: string; refreshToken: string }> {
        if (!account.isVerified) {
            await this.sendVerificationMailTo(account);
            throw new AccountNotVerifiedError(account);
        }

        const accessTokenPayload = AccessTokenPayload.for(account);
        const accessToken = await this.accessTokenService.sign(accessTokenPayload);

        const refreshTokenPayload = RefreshTokenPayload.for(account);
        const refreshToken = await this.refreshTokenService.sign(refreshTokenPayload);

        return { accessToken, refreshToken };
    }

    /**
     * Refresh an account session.
     * @param account The account whose session we want to refresh.
     * @returns The access and refresh tokens.
     */
    public async refresh(account: Account): Promise<{ accessToken: string; refreshToken: string }> {
        const accessTokenPayload = AccessTokenPayload.for(account);
        const accessToken = await this.accessTokenService.sign(accessTokenPayload);

        const refreshTokenPayload = RefreshTokenPayload.for(account);
        const refreshToken = await this.refreshTokenService.sign(refreshTokenPayload);

        return { accessToken, refreshToken };
    }

    /**
     * Bootstraps the account recovery process for the specified account.
     * @param email The email of the account to recover.
     */
    public async requestRecover(email: string): Promise<void> {
        const account = await this.accountRepository.findByEmail(email);
        if (!account) return;

        await this.sendRecoveryMailTo(account);
    }

    /**
     * Sends a recover mail to an account.
     * @param account The account which to send the recovery mail.
     */
    protected async sendRecoveryMailTo(account: Account): Promise<void> {
        const recoverLifetime = this.recoverTokenService.getLifetime()?.toHuman();
        const recoverUrl = await this.generateRecoveryUrlFor(account);
        const mail = this.mailer
            .createMail()
            .to(account.email)
            .subject('Recover your Momokado account')
            .template('auth/account/recover')
            .set('recoverLifetime', recoverLifetime)
            .set('recoverUrl', recoverUrl)
            .build();
        await this.mailer.send(mail);
    }

    /**
     * Generates the recover link for an account.
     * @param account An account.
     * @returns A recover link for the account provided.
     */
    protected async generateRecoveryUrlFor(account: Account): Promise<string> {
        const tokenPayload = RecoverTokenPayload.for(account);
        const token = await this.recoverTokenService.sign(tokenPayload);
        const url = UrlBuilder.createFromUrl(this.config.momokado.web.url).addPath(
            VIEW_PATHS.auth.account.completeRecover,
        );
        const queryParams = url.getQueryParams();
        queryParams.add(this.config.momokado.recoverToken.queryName, token);
        queryParams.add('email', account.email);
        return url.toString();
    }

    /**
     * Updates an account.
     * @param account The account to update.
     * @param partial A partial with the values to update.
     * @returns The updated account.
     */
    public async update(account: Account, partial?: Partial<{ email: string; password: string }>): Promise<Account> {
        const newEmail = partial?.email;
        const newPassword = partial?.password;

        if (newEmail) account.setEmail(newEmail);
        if (newPassword) await account.setPassword(newPassword);

        await this.accountRepository.save(account);

        if (newEmail) await this.sendVerificationMailTo(account);

        return account;
    }

    /**
     * Recovers an account by setting a new password.
     * @param account The account to recover.
     * @param newPassword The new password for the account.
     * @returns The updated account.
     */
    public async recover(account: Account, newPassword: string): Promise<Account> {
        await account.setPassword(newPassword);

        await this.accountRepository.save(account);

        return account;
    }
}

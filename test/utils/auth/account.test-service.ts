import { UrlBuilder } from '@innova2/url-builder';
import { Credentials } from '@momokado/auth/dtos/credentials.dto';
import { RecoverRequestRequest } from '@momokado/auth/dtos/recover-reqeuest-request.dto';
import { SignUpRequest } from '@momokado/auth/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { VerifyResponse } from '@momokado/auth/dtos/verify-response.dto';
import { Account } from '@momokado/auth/models/account.model';
import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer } from '@momokado/framework/mail/mock.mailer';
import { Like } from '@momokado/framework/util/types/like';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { getCookies } from '@test/utils/cookies';
import request from 'supertest';
import { App } from 'supertest/types';

export class AccountTestService {
    protected server: App;
    protected mailer: MockMailer;

    public constructor(module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
        this.mailer = module.get<MockMailer>(IMailer);
    }

    public async signUp(requestDto: Like<SignUpRequest>): Promise<SignUpResponse> {
        const response = await request(this.server).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body as SignUpResponse;
        return body;
    }

    public async get(id: number): Promise<Account | null> {
        const account = await Account.findByPk(id);
        return account;
    }

    public async delete(id: number): Promise<void> {
        const account = await Account.findByPk(id);
        await account?.destroy();
    }

    public async verify(id: number): Promise<VerifyResponse> {
        const account = await this.get(id);

        expect(account).toBeDefined();

        const verificationMail = this.mailer.findOne({ to: [account!.email], template: 'auth/account/verify' })!;
        const verificationUrl: string = verificationMail.context['verificationUrl'];
        const verificationToken = UrlBuilder.createFromUrl(verificationUrl).getQueryParams().get('verification_token')!;

        const response = await request(this.server)
            .post(`/api/1/auth/accounts/${id}/verifications`)
            .set('Authorization', `Bearer ${verificationToken}`)
            .send();
        const body = response.body as VerifyResponse;

        return body;
    }

    public async signIn(credentials: Like<Credentials>): Promise<SignInCookies> {
        const response = await request(this.server).post(`/api/1/auth/sessions`).send({ credentials });
        const cookies = getCookies(response);
        const result = {
            access_token: cookies['access_token']!,
            refresh_token: cookies['refresh_token']!,
        };
        return result;
    }

    public async requestRecover(email: string): Promise<string> {
        const requestDto: Like<RecoverRequestRequest> = {
            email: email,
        };

        await request(this.server).post(`/api/1/auth/recover-requests`).send(requestDto);

        const recoverMail = this.mailer.findOne({ to: [email], template: 'auth/account/recover' });
        const recoverUrl: string = recoverMail!.context['recoverUrl'];
        const recoverToken = UrlBuilder.createFromUrl(recoverUrl).getQueryParams().get('recover_token')! as string;

        return recoverToken;
    }

    public async makeAdmin(id: number): Promise<void> {
        const account = (await this.get(id))!;
        account.isAdmin = true;
        await account.save();
    }

    public async signUpVerifyAndSignIn(
        requestDto: Like<SignUpRequest>,
    ): Promise<SignUpResponse & { cookies: SignInCookies }> {
        const signUpResponse = await this.signUp(requestDto);
        await this.verify(signUpResponse.id);
        const signInResponse = await this.signIn(requestDto);
        const response = {
            ...signUpResponse,
            cookies: signInResponse,
        };
        return response;
    }

    public async signUpVerifyAndSignInAsAdmin(): Promise<SignUpResponse & { cookies: SignInCookies }> {
        const requestDto = {
            email: 'admin@test.momokado.com',
            password: 'Admin_Pa$5w0rd',
        };
        const signUpResponse = await this.signUp(requestDto);
        await this.verify(signUpResponse.id);
        await this.makeAdmin(signUpResponse.id);
        const signInResponse = await this.signIn(requestDto);
        const response = {
            ...signUpResponse,
            cookies: signInResponse,
        };
        return response;
    }
}

export interface SignInCookies {
    access_token: string;
    refresh_token: string;
}

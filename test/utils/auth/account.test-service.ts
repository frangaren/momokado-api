import { UrlBuilder } from '@innova2/url-builder';
import { SignInRequest } from '@momokado/auth/dtos/sign-in-request.dto';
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

export class AccountTestService {
    protected server: unknown;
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

    public async find(id: number): Promise<Account | null> {
        const account = await Account.findByPk(id);
        return account;
    }

    public async delete(id: number): Promise<void> {
        const account = await Account.findByPk(id);
        await account?.destroy();
    }

    public async verify(id: number): Promise<VerifyResponse> {
        const account = await this.find(id);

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

    public async signIn(requestDto: Like<SignInRequest>): Promise<{ 'access-token': string; 'refresh-token': string }> {
        const response = await request(this.server).post(`/api/1/auth/sessions`).send(requestDto);
        const cookies = getCookies(response);
        const result = {
            ['access-token']: cookies['access-token']!,
            ['refresh-token']: cookies['refresh-token']!,
        };
        return result;
    }
}

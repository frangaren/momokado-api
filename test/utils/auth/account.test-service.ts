import { SignUpRequest } from '@momokado/auth/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/dtos/sign-up-response.dto';
import { Account } from '@momokado/auth/models/account.model';
import { Like } from '@momokado/framework/util/types/like';
import request from 'supertest';

export class AccountTestService {
    protected server: unknown;

    public constructor(server: unknown) {
        this.server = server;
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
}

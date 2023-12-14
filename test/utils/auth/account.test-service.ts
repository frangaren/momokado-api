import { Account } from '@momokado/auth/account/account.model';
import { SignUpRequest } from '@momokado/auth/account/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/account/dtos/sign-up-response.dto';
import { Like } from '@momokado/framework/util/types/like';
import request from 'supertest';

export class AccountTestService {
    protected server: any;

    public constructor(server: any) {
        this.server = server;
    }

    public async signUp(requestDto: Like<SignUpRequest>): Promise<SignUpResponse> {
        const response = await request(this.server).post('/api/1/auth/accounts').send(requestDto);
        const body = response.body;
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

import { AddOrUpdateWordRequest } from '@momokado/dictionary/dtos/add-or-update-word-request.dto';
import { AddOrUpdateWordResponse } from '@momokado/dictionary/dtos/add-or-update-word-response.dto';
import { RetrieveWordResponse } from '@momokado/dictionary/dtos/retrieve-word-response.dto';
import { Word } from '@momokado/dictionary/models/word.model';
import { Like } from '@momokado/framework/util/types/like';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import request from 'supertest';
import { App } from 'supertest/types';

export class WordTestService {
    protected server: App;

    public constructor(_module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
    }

    public async delete(id: number): Promise<void> {
        const word = (await Word.findByPk(id))!;
        await Promise.all(word.meanings.map(meaning => meaning.destroy()));
        await word.destroy();
    }

    public async get(idOrWord: string | number): Promise<RetrieveWordResponse> {
        const response = await request(this.server).get(`/api/1/dictionary/words/${idOrWord}`).send();
        const body = response.body as RetrieveWordResponse;
        return body;
    }

    public async addOrUpdate(
        requestDto: Like<AddOrUpdateWordRequest>,
        cookies: Like<SignInCookies>,
    ): Promise<AddOrUpdateWordResponse> {
        const response = await request(this.server)
            .post(`/api/1/dictionary/words`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateWordResponse;
        return body;
    }
}

import { AddOrUpdateKanjiRequest } from '@momokado/dictionary/dtos/add-or-update-kanji-request.dto';
import { AddOrUpdateKanjiResponse } from '@momokado/dictionary/dtos/add-or-update-kanji-response.dto';
import { AddOrUpdateWordResponse } from '@momokado/dictionary/dtos/add-or-update-word-response.dto';
import { RetrieveWordResponse } from '@momokado/dictionary/dtos/retrieve-word-response.dto';
import { Kanji } from '@momokado/dictionary/models/kanji.model';
import { Like } from '@momokado/framework/util/types/like';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import request from 'supertest';
import { App } from 'supertest/types';

export class KanjiTestService {
    protected server: App;

    public constructor(_module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
    }

    public async delete(id: number): Promise<void> {
        const kanji = (await Kanji.findByPk(id))!;
        await Promise.all(kanji.readings.map(reading => reading.destroy()));
        await Promise.all(kanji.meanings.map(meaning => meaning.destroy()));
        await kanji.destroy();
    }

    public async get(idOrKanji: string | number): Promise<RetrieveWordResponse> {
        const response = await request(this.server).get(`/api/1/dictionary/kanji/${idOrKanji}`).send();
        const body = response.body as RetrieveWordResponse;
        return body;
    }

    public async addOrUpdate(
        requestDto: Like<AddOrUpdateKanjiRequest>,
        cookies: Like<SignInCookies>,
    ): Promise<AddOrUpdateKanjiResponse> {
        const response = await request(this.server)
            .post(`/api/1/dictionary/kanji`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as AddOrUpdateWordResponse;
        return body;
    }
}

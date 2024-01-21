import { Like } from '@momokado/framework/util/types/like';
import { RetrieveLibraryResponse } from '@momokado/library/dtos/retrieve-library-response.dto';
import { UpdateLibraryRequest } from '@momokado/library/dtos/update-library-request.dto';
import { UpdateLibraryResponse } from '@momokado/library/dtos/update-library-response.dto';
import { LibraryKanji } from '@momokado/library/models/library-kanji.model';
import { LibraryWord } from '@momokado/library/models/library-word.model';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import request from 'supertest';
import { App } from 'supertest/types';

export class LibraryTestService {
    protected server: App;

    public constructor(_module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
    }

    public async delete(id: number): Promise<void> {
        const libraryWords = await LibraryWord.findAll({ where: { ownerId: id } });
        await Promise.all(libraryWords.map(libraryWord => libraryWord.destroy()));
        const libraryKanji = await LibraryKanji.findAll({ where: { ownerId: id } });
        await Promise.all(libraryKanji.map(libraryKanji => libraryKanji.destroy()));
    }

    public async get(id: number, cookies: Like<SignInCookies>): Promise<RetrieveLibraryResponse> {
        const response = await request(this.server)
            .get(`/api/1/library/libraries/${id}`)
            .set('Cookie', formatCookies(cookies))
            .send();
        const body = response.body as RetrieveLibraryResponse;
        return body;
    }

    public async update(
        id: number,
        requestDto: Like<UpdateLibraryRequest>,
        cookies: Like<SignInCookies>,
    ): Promise<UpdateLibraryResponse> {
        const response = await request(this.server)
            .put(`/api/1/library/libraries/${id}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as UpdateLibraryResponse;
        return body;
    }
}

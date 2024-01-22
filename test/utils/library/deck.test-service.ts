import { Like } from '@momokado/framework/util/types/like';
import { CreateDeckRequest } from '@momokado/library/dtos/create-deck-request.dto';
import { UpdateDeckResponse } from '@momokado/library/dtos/create-deck-response.dto';
import { DeleteDeckResponse } from '@momokado/library/dtos/delete-deck-response.dto';
import { ListDecksResponse } from '@momokado/library/dtos/list-decks-response.dto';
import { RetrieveDeckResponse } from '@momokado/library/dtos/retrieve-deck-response.dto';
import { UpdateDeckRequest } from '@momokado/library/dtos/update-deck-request.dto';
import { CreateDeckResponse } from '@momokado/library/dtos/update-deck-response.dto';
import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { SignInCookies } from '@test/utils/auth/account.test-service';
import { formatCookies } from '@test/utils/cookies';
import request from 'supertest';
import { App } from 'supertest/types';

export class DeckTestService {
    protected server: App;

    public constructor(_module: TestingModule, app: INestApplication) {
        this.server = app.getHttpServer();
    }

    public async list(cookies: Like<SignInCookies>): Promise<ListDecksResponse> {
        const response = await request(this.server).get(`/api/1/library/decks`).set('Cookie', formatCookies(cookies));
        const body = response.body as ListDecksResponse;
        return body;
    }

    public async retrieve(id: number, cookies: Like<SignInCookies>): Promise<RetrieveDeckResponse> {
        const response = await request(this.server)
            .get(`/api/1/library/decks/${id}`)
            .set('Cookie', formatCookies(cookies));
        const body = response.body as RetrieveDeckResponse;
        return body;
    }

    public async exists(id: number, cookies: Like<SignInCookies>): Promise<boolean> {
        const response = await request(this.server)
            .get(`/api/1/library/decks/${id}`)
            .set('Cookie', formatCookies(cookies));
        return response.status !== 404;
    }

    public async create(
        requestDto: Like<CreateDeckRequest>,
        cookies: Like<SignInCookies>,
    ): Promise<CreateDeckResponse> {
        const response = await request(this.server)
            .post(`/api/1/library/decks`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as CreateDeckResponse;
        return body;
    }

    public async update(
        id: number,
        requestDto: Like<UpdateDeckRequest>,
        cookies: Like<SignInCookies>,
    ): Promise<UpdateDeckResponse> {
        const response = await request(this.server)
            .put(`/api/1/library/decks/${id}`)
            .set('Cookie', formatCookies(cookies))
            .send(requestDto);
        const body = response.body as UpdateDeckResponse;
        return body;
    }

    public async delete(id: number, cookies: Like<SignInCookies>): Promise<DeleteDeckResponse> {
        const response = await request(this.server)
            .put(`/api/1/library/decks/${id}`)
            .set('Cookie', formatCookies(cookies));
        const body = response.body as DeleteDeckResponse;
        return body;
    }
}

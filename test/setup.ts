import { createConfig } from '@momokado/framework/config/config.module';
import pg from 'pg';

const config = createConfig({ silent: true });
let client: pg.Client;

beforeAll(async () => {
    client = new pg.Client({
        user: config.database.username,
        database: config.database.name,
        password: config.database.password,
        port: config.database.port,
        host: config.database.host,
    });
    await client.connect();
});

beforeEach(async () => {
    await client.query('DROP SCHEMA IF EXISTS public CASCADE;');
    await client.query('CREATE SCHEMA public;');
    await client.query('GRANT ALL ON SCHEMA public TO postgres;');
    await client.query('GRANT ALL ON SCHEMA public TO public;');
});

afterEach(() => {
    global.gc?.();
});

afterAll(async () => {
    await client.end();
});

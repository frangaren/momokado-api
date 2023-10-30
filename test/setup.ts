import { readFileSync } from 'fs';
import knex, { Knex } from 'knex';
import path from 'path';
import { Client as PostgreSqlClient } from 'pg';

export default async function setup(): Promise<void> {
    const config = loadConfiguration();

    const client = await createPostgreSqlClient(config);
    const databaseName = config.database.name;
    await dropDatabase(client, databaseName);
    await createDatabase(client, databaseName);
    await client.end();

    const database = createKnexClient(config);
    await database.migrate.latest();
    await database.seed.run();
    await new Promise(resolve => database.destroy(resolve));
}

const CONFIG_FILE_SUFFIX = '.config.json';

function loadConfiguration(): any {
    const environment = (
        process.env['NODE_ENV'] ?? 'development'
    ).toLowerCase();

    const configFile = environment + CONFIG_FILE_SUFFIX;
    const configPath = path.join(process.cwd(), configFile);

    const configBuffer = readFileSync(configPath, 'utf8');
    const configString = configBuffer.toString();
    const config = JSON.parse(configString) as object;

    return config;
}

function createKnexClient(config: any): Knex {
    return knex({
        client: config.database.client,
        debug: config.database.debug,
        connection: {
            user: config.database.user,
            database: config.database.name,
            password: config.database.password,
            port: config.database.port,
            host: config.database.host,
        },
        pool: {
            min: config.database.pool.min,
            max: config.database.pool.max,
        },
        migrations: {
            tableName: config.database.migrations.tableName,
            directory: config.database.migrations.directory,
        },
        seeds: {
            directory: config.database.seeds.directory,
        },
    });
}

async function createPostgreSqlClient(config: any): Promise<PostgreSqlClient> {
    const user = config.database.user;
    const password = config.database.password;
    const host = config.database.host;
    const port = config.database.port;
    const client = new PostgreSqlClient({
        user: user,
        database: 'postgres',
        password: password,
        port: port,
        host: host,
    });
    await client.connect();
    return client;
}

async function dropDatabase(
    client: PostgreSqlClient,
    database: string,
): Promise<void> {
    await client.query(`DROP DATABASE IF EXISTS ${database};`);
}

async function createDatabase(
    client: PostgreSqlClient,
    database: string,
): Promise<void> {
    await client.query(`CREATE DATABASE ${database};`);
}

import { readFileSync } from 'fs';
import knex, { Knex } from 'knex';
import path from 'path';
import { Client as PostgreSqlClient } from 'pg';

export default async function setup(): Promise<void> {
    const config = loadConfiguration();
    const databaseConfig = config['database'] as Record<string, unknown>;

    const client = await createPostgreSqlClient(databaseConfig);
    const databaseName = databaseConfig['name'] as string;
    await dropDatabase(client, databaseName);
    await createDatabase(client, databaseName);
    await client.end();

    const database = createKnexClient(databaseConfig);
    await database.migrate.latest();
    await database.seed.run();
    await new Promise(resolve => {
        database.destroy(resolve);
    });
}

const CONFIG_FILE_SUFFIX = '.config.json';

function loadConfiguration(): Record<string, unknown> {
    const environment = (
        process.env['NODE_ENV'] ?? 'development'
    ).toLowerCase();

    const configFile = environment + CONFIG_FILE_SUFFIX;
    const configPath = path.join(process.cwd(), configFile);

    const configBuffer = readFileSync(configPath, 'utf8');
    const configString = configBuffer.toString();
    const config = JSON.parse(configString) as Record<string, unknown>;

    return config;
}

function createKnexClient(config: Record<string, unknown>): Knex {
    const poolConfig = config['pool'] as Record<string, unknown>;
    const migrationsConfig = config['migrations'] as Record<string, unknown>;
    const seedsConfig = config['seeds'] as Record<string, unknown>;
    return knex({
        client: config['client'] as string,
        debug: config['debug'] as boolean,
        connection: {
            user: config['user'] as string,
            database: config['name'] as string,
            password: config['password'] as string,
            port: config['port'] as number,
            host: config['host'] as string,
            filename: config['filename'] as string,
        },
        useNullAsDefault: config['useNullAsDefault'] as boolean,
        pool: {
            min: poolConfig['min'] as number,
            max: poolConfig['max'] as number,
        },
        migrations: {
            tableName: migrationsConfig['tableName'] as string,
            directory: migrationsConfig['directory'] as string,
        },
        seeds: {
            directory: seedsConfig['directory'] as string,
        },
    });
}

async function createPostgreSqlClient(
    config: Record<string, unknown>,
): Promise<PostgreSqlClient> {
    const user = config['user'] as string;
    const password = config['password'] as string;
    const port = config['port'] as number;
    const host = config['host'] as string;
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

import { readFileSync } from 'fs';
import { Knex } from 'knex';
import path from 'path';

const environment = process.env['NODE_ENV'] ?? 'development';

const fileName = `${environment}.config.json`;
const filePath = path.join('.', fileName);
const fileContents = readFileSync(filePath, { encoding: 'utf-8' });

const configuration = JSON.parse(fileContents);

const knexOptions: Knex.Config = {
    client: configuration.database.client,
    connection: {
        database: configuration.database.name,
        user: configuration.database.user,
        password: configuration.database.password,
        host: configuration.database.host,
        port: configuration.database.port,
    },
    pool: {
        min: configuration.database.pool.min,
        max: configuration.database.pool.max,
    },
    migrations: {
        tableName: configuration.database.migrations.tableName,
        directory: configuration.database.migrations.directory,
    },
    seeds: {
        directory: configuration.database.seeds.directory,
    },
    debug: configuration.database.debug,
};

export default knexOptions;

import { DatabaseConfiguration } from '@momokado/configuration/dtos/database/database-configuration.dto';
import { DatabaseConnection } from '@momokado/persistence/database/database-connection';
import knex from 'knex';

/**
 * Creates a database connection.
 * @param config The configuration for the database.
 * @returns A database connection.
 */
export function createDatabaseConnection(
    config: DatabaseConfiguration,
): DatabaseConnection {
    const connection = knex({
        client: config.client,
        debug: config.debug,
        connection: {
            user: config.user,
            database: config.name,
            password: config.password,
            port: config.port,
            host: config.host,
        },
        pool: {
            min: config.pool.min,
            max: config.pool.max,
        },
        migrations: {
            tableName: config.migrations.tableName,
            directory: config.migrations.directory,
        },
        seeds: {
            directory: config.seeds.directory,
        },
    });
    return connection as DatabaseConnection;
}

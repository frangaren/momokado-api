import { DatabaseConfiguration } from '@momokado/configuration/dtos/database/database-configuration.dto';
import { createDatabaseConnection } from '@momokado/persistence/database/database-connection.factory';
import knex, { Knex } from 'knex';

jest.mock('knex', () => ({
    __esModule: true,
    default: jest.fn(),
}));

describe('createDatabaseConnection(config)', () => {
    const CONFIG: DatabaseConfiguration = {
        client: Symbol('config.client'),
        debug: Symbol('config.debug'),
        user: Symbol('config.user'),
        name: Symbol('config.name'),
        password: Symbol('config.password'),
        port: Symbol('config.port'),
        host: Symbol('config.host'),
        pool: {
            min: Symbol('config.pool.min'),
            max: Symbol('config.pool.max'),
        },
        migrations: {
            tableName: Symbol('config.migrations.tableName'),
            directory: Symbol('config.migrations.directory'),
        },
        seeds: {
            directory: Symbol('config.seeds.directory'),
        },
    } as unknown as DatabaseConfiguration;

    const KNEX_RETURN_VALUE: Knex<object, unknown> = Symbol(
        'knex return',
    ) as unknown as Knex<object, unknown>;

    const knexMock = knex as jest.MockedFn<typeof knex>;

    beforeEach(() => {
        knexMock.mockReturnValue(KNEX_RETURN_VALUE);
    });

    afterEach(() => {
        knexMock.mockReset();

        jest.restoreAllMocks();
    });

    it('should call `knex` with the values of `config`', () => {
        const knexConfig = {
            client: CONFIG.client,
            debug: CONFIG.debug,
            connection: {
                user: CONFIG.user,
                database: CONFIG.name,
                password: CONFIG.password,
                port: CONFIG.port,
                host: CONFIG.host,
            },
            pool: {
                min: CONFIG.pool.min,
                max: CONFIG.pool.max,
            },
            migrations: {
                tableName: CONFIG.migrations.tableName,
                directory: CONFIG.migrations.directory,
            },
            seeds: {
                directory: CONFIG.seeds.directory,
            },
        };

        createDatabaseConnection(CONFIG);

        expect(knexMock).toBeCalledWith(knexConfig);
    });

    it('should return the value returned by `knex`', () => {
        const connection = createDatabaseConnection(CONFIG);

        expect(connection).toBe(KNEX_RETURN_VALUE);
    });
});

import { DatabaseConfiguration } from '@momokado/configuration/dtos/database/database-configuration.dto';
import {
    CONFIGURATION_SERVICE_TOKEN,
    ConfigurationService,
} from '@momokado/configuration/services/configuration.service';
import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { createDatabaseConnection } from '@momokado/persistence/database/database-connection.factory';
import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { Test } from '@nestjs/testing';

jest.mock('@momokado/persistence/database/database-connection.factory');

describe('DatabaseModule', () => {
    const CONNECTION: DatabaseConnection = {
        destroy: jest.fn(),
    } as unknown as DatabaseConnection;

    const createDatabaseConnectionMock =
        createDatabaseConnection as jest.MockedFn<
            typeof createDatabaseConnection
        >;

    // eslint-disable-next-line @typescript-eslint/unbound-method
    const connectionDestroyMock = CONNECTION.destroy as jest.MockedFn<
        typeof CONNECTION.destroy
    >;

    beforeEach(() => {
        createDatabaseConnectionMock.mockReturnValue(CONNECTION);
        connectionDestroyMock.mockResolvedValue();
    });

    afterEach(() => {
        connectionDestroyMock.mockReset();

        jest.restoreAllMocks();
    });

    it('should export `DatabaseConnection`', async () => {
        await expect(DatabaseModule).toExport(
            DATABASE_CONNECTION_TOKEN,
            CONNECTION,
        );
    });

    it('should call `createDatabaseConnection`', async () => {
        const module = await Test.createTestingModule({
            imports: [DatabaseModule],
        }).compile();
        await module.init();

        const configService = module.get<ConfigurationService>(
            CONFIGURATION_SERVICE_TOKEN,
        );
        const databaseConfig =
            configService.get<DatabaseConfiguration>('database');

        expect(createDatabaseConnectionMock).toBeCalledWith(databaseConfig);

        await module.close();
    });

    it('should dispose the database connection when the module is destroyed', async () => {
        const module = await Test.createTestingModule({
            imports: [DatabaseModule],
        }).compile();
        await module.init();
        await module.close();

        // eslint-disable-next-line @typescript-eslint/unbound-method
        expect(CONNECTION.destroy).toBeCalledTimes(1);
    });
});

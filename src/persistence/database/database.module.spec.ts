import { ConfigurationService } from '@momokado/configuration/services/configuration.service';
import { DatabaseConnection } from '@momokado/persistence/database/database-connection';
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

    const connectionDestroyMock = CONNECTION.destroy as jest.MockedFn<
        typeof CONNECTION.destroy
    >;

    beforeEach(() => {
        createDatabaseConnectionMock.mockReturnValue(CONNECTION);
        connectionDestroyMock.mockResolvedValue();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should export `DatabaseConnection`', async () => {
        const module = await Test.createTestingModule({
            imports: [DatabaseModule],
            providers: [
                {
                    provide: 'mock-provider',
                    useFactory: (connection: DatabaseConnection) => {
                        expect(connection).toBe(CONNECTION);
                    },
                    inject: [DatabaseConnection],
                },
            ],
        }).compile();
        await module.close();
    });

    it('should call `createDatabaseConnection`', async () => {
        const module = await Test.createTestingModule({
            imports: [DatabaseModule],
        }).compile();

        const configService =
            module.get<ConfigurationService>(ConfigurationService);
        const databaseConfig = configService.get('database');

        expect(createDatabaseConnectionMock).toBeCalledWith(databaseConfig);

        await module.close();
    });

    it('should dispose the database connection when the module is destroyed', async () => {
        const module = await Test.createTestingModule({
            imports: [DatabaseModule],
        }).compile();
        await module.close();

        expect(CONNECTION.destroy).toBeCalledTimes(1);
    });
});

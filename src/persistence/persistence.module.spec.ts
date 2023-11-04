import { DATABASE_CONNECTION_TOKEN } from '@momokado/persistence/database/database-connection';
import { PersistenceModule } from '@momokado/persistence/persistence.module';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';

jest.mock('@momokado/persistence/database/database.module');

describe('PersistenceModule', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should export the `DatabaseConnection`', async () => {
        await expect(PersistenceModule).toExport(DATABASE_CONNECTION_TOKEN);
    });

    it('should export the `UnitOfWorkFactory`', async () => {
        await expect(PersistenceModule).toExport(
            UnitOfWorkFactory,
            expect.any(UnitOfWorkFactory),
        );
    });
});

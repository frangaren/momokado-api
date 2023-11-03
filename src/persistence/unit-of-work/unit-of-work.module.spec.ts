import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { UnitOfWorkModule } from '@momokado/persistence/unit-of-work/unit-of-work.module';

jest.mock('@momokado/persistence/database/database.module');

describe('UnitOfWorkModule', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should export a `UnitOfWorkFactory`', async () => {
        await expect(UnitOfWorkModule).toExport(
            UnitOfWorkFactory,
            expect.any(UnitOfWorkFactory),
        );
    });
});

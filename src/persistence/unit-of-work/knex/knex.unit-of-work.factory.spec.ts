import { DatabaseConnection } from '@momokado/persistence/database/database-connection';
import { KnexUnitOfWork } from '@momokado/persistence/unit-of-work/knex/knex.unit-of-work';
import { KnexUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/knex/knex.unit-of-work.factory';
import {
    IsolationLevel,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Knex } from 'knex';

jest.mock('@momokado/persistence/unit-of-work/knex/knex.unit-of-work', () => ({
    __esModule: true,
    KnexUnitOfWork: jest.fn(),
}));

describe('KnexUnitOfWorkFactory', () => {
    let factory: KnexUnitOfWorkFactory;

    const OPTIONS = {
        readOnly: true,
        isolationLevel: IsolationLevel.SERIALIZABLE,
    } as UnitOfWorkOptions;

    const TRANSACTION = Symbol('transasction') as unknown as Knex.Transaction;

    const unitOfWork = new KnexUnitOfWork(TRANSACTION, new Map(), OPTIONS);

    const mockDatabaseConnection = {
        transaction: jest.fn(),
    } as unknown as jest.Mocked<DatabaseConnection>;

    const KnexUnitOfWorkMock = KnexUnitOfWork as unknown as jest.MockedClass<
        Constructor<KnexUnitOfWork>
    >;

    beforeEach(() => {
        mockDatabaseConnection.transaction.mockResolvedValue(TRANSACTION);
        KnexUnitOfWorkMock.mockReturnValue(unitOfWork);

        factory = new KnexUnitOfWorkFactory(mockDatabaseConnection);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this._create(options)', () => {
        it('should create a transaction', async () => {
            await factory.create();

            // eslint-disable-next-line @typescript-eslint/unbound-method
            expect(mockDatabaseConnection.transaction).toBeCalledWith();
        });

        it('should create an instance of `KnexUnitOfWork` with transaction, the map of factories and options', async () => {
            await factory.create(OPTIONS);

            expect(KnexUnitOfWorkMock).toBeCalledWith(
                TRANSACTION,
                expect.any(Map),
                OPTIONS,
            );
        });

        it('should return the unit of work constructed', async () => {
            const result = await factory.create();

            expect(result).toBe(unitOfWork);
        });
    });
});

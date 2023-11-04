import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { KnexRepository } from '@momokado/persistence/repository/knex/knex.repository';
import { Knex } from 'knex';

describe('KnexRepository', () => {
    let repository: MockRepository;

    beforeEach(() => {
        repository = new MockRepository();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('this.setTransaction(transaction)', () => {
        it('should set the value of `this.transaction`', () => {
            const MOCK_TRANSACTION = Symbol(
                'MOCK_TRANSACTION',
            ) as unknown as Knex.Transaction;

            repository.setConnection(MOCK_TRANSACTION);

            expect(repository.connection).toBe(MOCK_TRANSACTION);
        });
    });

    describe('this.save(aggregate)', () => {
        it('should just resolve', async () => {
            const MOCK_TRANSACTION = Symbol(
                'MOCK_TRANSACTION',
            ) as unknown as Knex.Transaction;

            repository.setConnection(MOCK_TRANSACTION);

            const result = repository.save(
                new MockAggregateRoot(MockId.generate()),
            );

            await expect(result).resolves.not.toBeDefined();
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {}

class MockRepository extends KnexRepository<MockAggregateRoot> {
    public declare connection: Knex.Transaction;

    public get(id: MockId): Promise<MockAggregateRoot> {
        return Promise.resolve(new MockAggregateRoot(id));
    }

    public override async save(aggregate: MockAggregateRoot): Promise<void> {
        await super.save(aggregate);
    }
}

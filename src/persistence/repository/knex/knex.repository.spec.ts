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

            repository.setTransaction(MOCK_TRANSACTION);

            expect(repository.transaction).toBe(MOCK_TRANSACTION);
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {}

class MockRepository extends KnexRepository<MockAggregateRoot> {
    public declare transaction: Knex.Transaction;

    public get(id: MockId): Promise<MockAggregateRoot> {
        return Promise.resolve(new MockAggregateRoot(id));
    }

    public save(_aggregate: MockAggregateRoot): Promise<void> {
        return Promise.resolve();
    }
}

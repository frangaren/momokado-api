import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { KnexRepository } from '@momokado/persistence/repository/knex/knex.repository';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    KnexUnitOfWork,
    NotAKnexRepositoryError,
} from '@momokado/persistence/unit-of-work/knex/knex.unit-of-work';
import { UnitOfWorkOptions } from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';
import { Knex } from 'knex';

describe('KnexUnitOfWork', () => {
    let unitOfWork: KnexUnitOfWork;
    let mockRepository: MockRepository;
    let mockFactories: Map<Constructor<AggregateRoot>, Factory<Repository>>;

    const mockTransaction = {
        commit: jest.fn().mockResolvedValue(undefined),
        rollback: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<Knex.Transaction>;

    const notAnEntityType = Symbol(
        'not an entity',
    ) as unknown as Constructor<AggregateRoot>;

    const notARepository = Symbol('not a repository') as unknown as Repository;

    const notARepositoryFactory = jest.fn();

    const mockRepositoryFactory = jest.fn();

    const mockOptions = Symbol('options') as unknown as UnitOfWorkOptions;

    beforeEach(() => {
        mockRepository = new MockRepository();

        notARepositoryFactory.mockReturnValue(notARepository);
        mockRepositoryFactory.mockReturnValue(mockRepository);

        mockFactories = new Map([
            [notAnEntityType, notARepositoryFactory],
            [MockAggregateRoot, mockRepositoryFactory],
        ]);

        unitOfWork = new KnexUnitOfWork(
            mockTransaction,
            mockFactories,
            mockOptions,
        );
    });

    afterEach(() => {
        mockTransaction.commit.mockReset();
        mockTransaction.rollback.mockReset();

        mockRepository.setConnection.mockReset();

        notARepositoryFactory.mockReset();
        mockRepositoryFactory.mockReset();

        jest.restoreAllMocks();
    });

    describe('constructor(transaction, factories, options)', () => {
        it('should save `options` in `this.options`', () => {
            expect(unitOfWork.options).toBe(mockOptions);
        });
    });

    describe('this.getRepositoryFor(aggregateRootType)', () => {
        it('should throw a `NotAKnexRepositoryError` if the repository is not an instance of `KnexRepository`', async () => {
            const result = unitOfWork.getRepositoryFor(notAnEntityType);

            await expect(result).rejects.toThrow(NotAKnexRepositoryError);
        });

        it('should call `setConnection` in the repository', async () => {
            await unitOfWork.getRepositoryFor(MockAggregateRoot);

            expect(mockRepository.setConnection).toBeCalledWith(
                mockTransaction,
            );
        });

        it('should return the repository', async () => {
            const result = await unitOfWork.getRepositoryFor(MockAggregateRoot);

            expect(result).toBe(mockRepository);
        });
    });

    describe('this.commit()', () => {
        it('should call `commit` in the transaction', async () => {
            await unitOfWork.commit();

            // eslint-disable-next-line @typescript-eslint/unbound-method
            expect(mockTransaction.commit).toBeCalledWith();
        });
    });

    describe('this.rollback()', () => {
        it('should call `rollback` in the transaction', async () => {
            await unitOfWork.rollback();

            // eslint-disable-next-line @typescript-eslint/unbound-method
            expect(mockTransaction.rollback).toBeCalledWith();
        });
    });
});

describe('NotAKnexRepositoryError', () => {
    describe('constructor(repository)', () => {
        it("should create an error with message `${repository.name} is not a 'KnexRepository'`", () => {
            const error = new NotAKnexRepositoryError(MockRepository);

            expect(error.message).toBe(
                "'MockRepository' is not a 'KnexRepository'",
            );
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {}

class MockRepository extends KnexRepository<MockAggregateRoot> {
    public override setConnection = jest.fn();

    public get(id: MockId): Promise<MockAggregateRoot> {
        return Promise.resolve(new MockAggregateRoot(id));
    }

    public override async save(aggregate: MockAggregateRoot): Promise<void> {
        await super.save(aggregate);
    }
}

import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    RepositoryNotFoundError,
    UnitOfWork,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';

describe('UnitOfWork', () => {
    const repositoryTypes = new Map<
        Constructor<AggregateRoot>,
        Factory<Repository>
    >();

    let unitOfWork: MockUnitOfWork;

    let repository1Factory: Factory<MockRepository1>;
    let mockRepository1Factory: jest.MockedFn<Factory<MockRepository1>>;

    beforeEach(() => {
        mockRepository1Factory = repository1Factory = jest
            .fn()
            .mockReturnValue(new MockRepository1());

        repositoryTypes.clear();
        repositoryTypes.set(MockAggregateRoot1, repository1Factory);

        unitOfWork = new MockUnitOfWork(
            repositoryTypes,
            DEFAULT_UNIT_OF_WORK_OPTIONS,
        );
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getRepositoryFor(aggregateRootType)', () => {
        describe('should create an instance if it does not exist yet', () => {
            it('should return `RepositoryNotFoundError` if no repository for an aggregate root exists', async () => {
                const result = unitOfWork.getRepositoryFor(MockAggregateRoot2);

                await expect(result).rejects.toThrow(RepositoryNotFoundError);
            });

            it('should call the factory of the repository', async () => {
                await unitOfWork.getRepositoryFor(MockAggregateRoot1);

                expect(mockRepository1Factory).toBeCalledWith();
            });

            it('should return the value of the factory', async () => {
                const REPOSITORY1_RETURN = Symbol('Repository1 return');
                mockRepository1Factory.mockReturnValue(
                    REPOSITORY1_RETURN as unknown as MockRepository1,
                );

                const result =
                    await unitOfWork.getRepositoryFor(MockAggregateRoot1);

                expect(result).toBe(REPOSITORY1_RETURN);
            });
        });

        it('should return an existing instance if one exists', async () => {
            const repositoryA =
                await unitOfWork.getRepositoryFor(MockAggregateRoot1);
            const repositoryB =
                await unitOfWork.getRepositoryFor(MockAggregateRoot1);

            expect(repositoryA).toBe(repositoryB);
        });
    });
});

describe('RepositoryNotFoundError', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('constructor(aggregateRootType)', () => {
        class MockId extends Id {}

        class MockAggregateRoot extends AggregateRoot<MockId> {}

        it("should have the message `repository not found for aggregate root '${aggregateRootType.name}'`", () => {
            const error = new RepositoryNotFoundError(MockAggregateRoot);

            expect(error.message).toBe(
                "repository not found for aggregate root 'MockAggregateRoot'",
            );
        });
    });
});

class MockId1 extends Id {}

class MockAggregateRoot1 extends AggregateRoot<MockId1> {}

class MockRepository1 implements Repository<MockAggregateRoot1> {
    public get(id: MockId1): Promise<MockAggregateRoot1> {
        return Promise.resolve(new MockAggregateRoot1(id));
    }

    public save(_aggregate: MockAggregateRoot1): Promise<void> {
        return Promise.resolve();
    }
}

class MockId2 extends Id {}

class MockAggregateRoot2 extends AggregateRoot<MockId2> {}

class MockUnitOfWork extends UnitOfWork {
    public override commit(): Promise<void> {
        return Promise.resolve();
    }

    public override rollback(): Promise<void> {
        return Promise.resolve();
    }
}

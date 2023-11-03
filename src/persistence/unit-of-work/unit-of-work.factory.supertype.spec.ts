import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    RepositoryAlreadyExistsError,
    UnitOfWorkFactory,
} from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    IsolationLevel,
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';

describe('UnitOfWorkFactory', () => {
    let unitOfWorkFactory: MockUnitOfWorkFactory;
    let _createMock: jest.MockedFn<typeof unitOfWorkFactory._create>;

    beforeEach(() => {
        unitOfWorkFactory = new MockUnitOfWorkFactory();
        _createMock = unitOfWorkFactory._create;
    });

    afterEach(() => {
        _createMock.mockReset();

        jest.restoreAllMocks();
    });

    describe('this.create(options)', () => {
        it('should call the `_create` method', async () => {
            await unitOfWorkFactory.create();

            expect(_createMock).toBeCalledWith(expect.any(Object));
        });

        it('should forward the options the `_create` method if provided', async () => {
            const options = {
                readOnly: true,
                isolationLevel: IsolationLevel.SERIALIZABLE,
            } satisfies UnitOfWorkOptions;

            await unitOfWorkFactory.create(options);

            expect(_createMock).toBeCalledWith(options);
        });

        it('should call the `_create` method with default options if no options are provided', async () => {
            await unitOfWorkFactory.create();

            expect(_createMock).toBeCalledWith(DEFAULT_UNIT_OF_WORK_OPTIONS);
        });

        it('should fill the missing options in the options provided to the `_create` method', async () => {
            const options = {
                readOnly: true,
            } satisfies Partial<UnitOfWorkOptions>;

            await unitOfWorkFactory.create(options);

            expect(_createMock).toBeCalledWith({
                ...DEFAULT_UNIT_OF_WORK_OPTIONS,
                ...options,
            });
        });
    });

    describe('this.registerRepositoryFor(aggregateRootType, repositoryFactory)', () => {
        it('should add an entry to `this.factories`', () => {
            expect(
                unitOfWorkFactory.factories.get(MockAggregateRoot),
            ).not.toBeDefined();

            unitOfWorkFactory.registerRepositoryFor(
                MockAggregateRoot,
                mockRepositoryFactory,
            );

            expect(unitOfWorkFactory.factories.get(MockAggregateRoot)).toBe(
                mockRepositoryFactory,
            );
        });

        it('should throw a `RepositoryAlreadyExistsError` if an entry already exists for that aggregate root', () => {
            unitOfWorkFactory.registerRepositoryFor(
                MockAggregateRoot,
                mockRepositoryFactory,
            );

            expect(() => {
                unitOfWorkFactory.registerRepositoryFor(
                    MockAggregateRoot,
                    mockRepositoryFactory,
                );
            }).toThrow(RepositoryAlreadyExistsError);
        });
    });
});

describe('RepositoryAlreadyExistsError', () => {
    class MockId extends Id {}

    class MockAggregateRoot extends AggregateRoot<MockId> {}

    describe('constructor(aggregateRootType)', () => {
        it("should create an error with message `repository for aggregate root '${aggregateRootType.name}' already exists`", () => {
            const error = new RepositoryAlreadyExistsError(MockAggregateRoot);

            expect(error.message).toBe(
                "repository for aggregate root 'MockAggregateRoot' already exists",
            );
        });
    });
});

class MockId extends Id {}

class MockAggregateRoot extends AggregateRoot<MockId> {}

class MockRepository implements Repository<MockAggregateRoot> {
    public get(id: MockId): Promise<MockAggregateRoot> {
        return Promise.resolve(new MockAggregateRoot(id));
    }

    public save(_aggregate: MockAggregateRoot): Promise<void> {
        return Promise.resolve();
    }
}

const mockRepositoryFactory: Factory<MockRepository> = () =>
    new MockRepository();

class MockUnitOfWorkFactory extends UnitOfWorkFactory {
    public override readonly factories = new Map<
        Constructor<AggregateRoot>,
        Factory<Repository>
    >();

    public override _create = jest
        .fn()
        .mockReturnValue(undefined as unknown as UnitOfWork);
}

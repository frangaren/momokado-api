import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    RepositoryNotFoundError,
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';
import { mock } from 'jest-mock-extended';

/**
 * An unit of work that uses Knex.js behind.
 */
export class MockUnitOfWork extends UnitOfWork {
    /**
     * Should it ignore the factories registered before returning a mock?
     */
    public ignoreFactories = false;

    /**
     * Constructor for {@link KnexUnitOfWork}.
     * @param factories A map from aggregate root types to factories of
     * repositories.
     * @param transaction A Knex.js transaction.
     * @param options The options of the transaction.
     */
    public constructor(
        factories = new Map<Constructor<AggregateRoot>, Factory<Repository>>(),
        options: UnitOfWorkOptions = DEFAULT_UNIT_OF_WORK_OPTIONS,
    ) {
        super(factories, options);
    }

    public override getRepositoryFor<
        A extends AggregateRoot,
        R extends Repository<A> = Repository<A>,
    >(aggregateRootType: Constructor<A>): Promise<R> {
        let repository = this.repositories.get(aggregateRootType);
        if (repository === undefined) {
            const factory = this.factories.get(aggregateRootType);
            if (factory === undefined && !this.ignoreFactories) {
                throw new RepositoryNotFoundError(aggregateRootType);
            }
            repository = mock<R>();
            this.repositories.set(aggregateRootType, repository);
        }
        return Promise.resolve(repository as R);
    }

    public override commit = jest.fn().mockResolvedValue(undefined);

    public override rollback = jest.fn().mockResolvedValue(undefined);
}

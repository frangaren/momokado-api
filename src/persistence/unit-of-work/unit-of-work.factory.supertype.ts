import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    DEFAULT_UNIT_OF_WORK_OPTIONS,
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';

/**
 * An unit of work factory.
 */
export abstract class UnitOfWorkFactory {
    /**
     * A map from aggregate root types to factories of repositories.
     */
    protected readonly factories = new Map<
        Constructor<AggregateRoot>,
        Factory<Repository>
    >();

    /**
     * Creates a new unit of work.
     * @param options The options for the unit of work.
     * @returns A new unit of work.
     */
    public async create(
        options?: Partial<UnitOfWorkOptions>,
    ): Promise<UnitOfWork> {
        const actualOptions = { ...DEFAULT_UNIT_OF_WORK_OPTIONS, ...options };
        const unitOfWork = await this._create(actualOptions);
        return unitOfWork;
    }

    /**
     * Actually creates a new unit of work.
     * @param options The options for the unit of work.
     * @returns A new unit of work.
     */
    protected abstract _create(options: UnitOfWorkOptions): Promise<UnitOfWork>;

    /**
     * Registers a repository for an aggregate root type.
     * @param aggregateRootType An aggregate root type.
     * @param repositoryFactory A repository factory.
     */
    public registerRepositoryFor<
        A extends AggregateRoot,
        R extends Repository<A> = Repository<A>,
    >(aggregateRootType: Constructor<A>, repositoryFactory: Factory<R>): void {
        if (this.factories.has(aggregateRootType)) {
            throw new RepositoryAlreadyExistsError(aggregateRootType);
        }
        this.factories.set(aggregateRootType, repositoryFactory);
    }
}

/**
 * Error thrown when a repository already exists for an aggregate root type.
 */
export class RepositoryAlreadyExistsError extends Error {
    /**
     * Constructor for {@link RepositoryAlreadyExistsError}.
     * @param aggregateRootType The aggregate root type.
     */
    public constructor(aggregateRootType: Constructor<AggregateRoot>) {
        super(
            `repository for aggregate root '${aggregateRootType.name}' already exists`,
        );
    }
}

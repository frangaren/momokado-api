import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Repository } from '@momokado/persistence/repository/repository';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';

/**
 * An unit of works.
 */
export abstract class UnitOfWork {
    /**
     * A map from aggregate root types to factories of repositories.
     */
    protected readonly factories: ReadonlyMap<
        Constructor<AggregateRoot>,
        Factory<Repository>
    >;

    /**
     * A map from aggregate root types to repositories.
     */
    protected readonly repositories = new Map<
        Constructor<AggregateRoot>,
        Repository
    >();

    /**
     * The options of the unit of work.
     */
    public options: Readonly<UnitOfWorkOptions>;

    /**
     * Constructor for {@link UnitOfWork}.
     * @param factories A map from aggregate root types to factories of
     * repositories.
     * @param options The options of the unit of work.
     */
    public constructor(
        factories: Map<Constructor<AggregateRoot>, Factory<Repository>>,
        options: UnitOfWorkOptions,
    ) {
        this.factories = factories;
        this.options = options;
    }

    /**
     * Gets the repository for an {@link aggregateRootType}.
     * @param aggregateRootType An aggregate root type.
     * @returns A repository for the {@link aggreagateRootType}.
     */
    public async getRepositoryFor<
        A extends AggregateRoot,
        R extends Repository<A> = Repository<A>,
    >(aggregateRootType: Constructor<A>): Promise<R> {
        let repository = this.repositories.get(aggregateRootType);
        if (repository === undefined) {
            const factory = this.factories.get(aggregateRootType);
            if (factory === undefined) {
                throw new RepositoryNotFoundError(aggregateRootType);
            }
            repository = await factory();
            this.repositories.set(aggregateRootType, repository);
        }
        return repository as R;
    }

    /**
     * Commits the changes in this unit of work.
     * @returns A promise that resolves when done.
     */
    public abstract commit(): Promise<void>;

    /**
     * Rollbacks the changes in this unit of work.
     * @returns A promise that resolves when done.
     */
    public abstract rollback(): Promise<void>;
}

/**
 * An error thrown when no repository is found for an aggregate root.
 */
export class RepositoryNotFoundError extends Error {
    /**
     * Constructor for {@link RepositoryNotFoundError}.
     * @param aggregateRootType The aggregate root type.
     */
    public constructor(aggregateRootType: Constructor<AggregateRoot>) {
        super(
            `repository not found for aggregate root '${aggregateRootType.name}'`,
        );
    }
}

/**
 * Unit of work options.
 */
export interface UnitOfWorkOptions {
    /**
     * Is the transaction read only?
     */
    readOnly: boolean;

    /**
     * The isolation level of the unit of work.
     */
    isolationLevel: IsolationLevel;
}

/**
 * Unit of work isolation level.
 */
export enum IsolationLevel {
    READ_UNCOMMITTED = 'read uncommitted',
    READ_COMMITTED = 'read committed',
    SNAPSHOT = 'snapshot',
    REPEATABLE_READ = 'repeatable read',
    SERIALIZABLE = 'serializable',
}

/**
 * Default options for an unit of work.
 */
export const DEFAULT_UNIT_OF_WORK_OPTIONS = {
    readOnly: false,
    isolationLevel: IsolationLevel.READ_COMMITTED,
};

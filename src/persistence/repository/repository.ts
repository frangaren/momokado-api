import { DomainError } from '@momokado/domain-driven-design/domain/domain-error.supertype';
import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Id } from '@momokado/domain-driven-design/domain/value/id/id.value';
import { Constructor } from '@momokado/util/types/constructor';

/**
 * The repository of an aggregate.
 */
export interface Repository<A extends AggregateRoot = AggregateRoot> {
    /**
     * Gets an aggregate by {@link id}.
     * @param id The id of the aggregate to find.
     * @returns A promise that resolves to the aggregate. If no aggregate
     * exists with the provided {@link id}, the promise is rejected with a
     * `NotFoundError`. If some unknown error occurs, the promise is rejected
     * with an `UnknownFindError`.
     */
    get(id: A['id']): Promise<A>;

    /**
     * Saves an {@link aggregate} and collects its events.
     * @param aggregate The aggregate.
     * @returns A promise that resolves when saved. If some constraint is
     * violated, the promise is rejected with a `ConstraintViolationError`. If
     * some unknown error occurs, the promise is rejected with ans
     * `UnknownSaveError`.
     */
    save(aggregate: A): Promise<void>;
}

/**
 * Error thrown when an aggregate root is not found in a repository.
 */
export class AggregateRootNotFoundError extends DomainError {
    /**
     * Constructor for {@link AggregateRootNotFoundError}.
     */
    public constructor(aggregateTypeRoot: Constructor<AggregateRoot>, id: Id) {
        super(
            `could not find '${aggregateTypeRoot.name}' with id '${id.value}'`,
        );
    }
}

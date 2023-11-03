import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { KnexRepository } from '@momokado/persistence/repository/knex/knex.repository';
import { Repository } from '@momokado/persistence/repository/repository';
import {
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Constructor } from '@momokado/util/types/constructor';
import { Factory } from '@momokado/util/types/factory';
import { Knex } from 'knex';

/**
 * An unit of work that uses Knex.js behind.
 */
export class KnexUnitOfWork extends UnitOfWork {
    /**
     * The transaction for this unit of work.
     */
    protected readonly transaction: Knex.Transaction;

    /**
     * Constructor for {@link KnexUnitOfWork}.
     * @param factories A map from aggregate root types to factories of
     * repositories.
     * @param transaction A Knex.js transaction.
     * @param options The options of the transaction.
     */
    public constructor(
        transaction: Knex.Transaction,
        factories: Map<Constructor<AggregateRoot>, Factory<Repository>>,
        options: UnitOfWorkOptions,
    ) {
        super(factories, options);
        this.transaction = transaction;
    }

    public override async getRepositoryFor<
        A extends AggregateRoot,
        R extends Repository<A> = Repository<A>,
    >(aggregateRootType: Constructor<A>): Promise<R> {
        const repository = await super.getRepositoryFor<A, R>(
            aggregateRootType,
        );
        if (!(repository instanceof KnexRepository)) {
            throw new NotAKnexRepositoryError(
                repository.constructor as Constructor<Repository>,
            );
        }
        repository.setTransaction(this.transaction);
        return repository;
    }

    public override async commit(): Promise<void> {
        await this.transaction.commit();
    }

    public override async rollback(): Promise<void> {
        await this.transaction.rollback();
    }
}

/**
 * Error thrown when a repository registered is not a knex repository.
 */
export class NotAKnexRepositoryError extends Error {
    /**
     * Constructor for {@link NotAKnexRepositoryError}.
     * @param repository The repository.
     */
    public constructor(repository: Constructor<Repository>) {
        super(`'${repository.name}' is not a 'KnexRepository'`);
    }
}

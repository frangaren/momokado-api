import { AggregateRoot } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { Repository } from '@momokado/persistence/repository/repository';
import { Knex } from 'knex';

/**
 * A repository that uses Knex.js.
 */
export abstract class KnexRepository<A extends AggregateRoot = AggregateRoot>
    implements Repository<A>
{
    /**
     * The transaction that should be used in this repository.
     */
    protected transaction!: Knex.Transaction;

    /**
     * Sets the transaction for this repository.
     * @param transaction The transaction to use.
     */
    public setTransaction(transaction: Knex.Transaction): void {
        this.transaction = transaction;
    }

    public abstract get(id: A['id']): Promise<A>;

    public abstract save(aggregate: A): Promise<void>;
}

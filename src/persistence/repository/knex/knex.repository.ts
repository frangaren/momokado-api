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
     * The connection that should be used in this repository.
     */
    protected connection!: Knex;

    /**
     * Sets the connection for this repository.
     * @param connection The connection to use.
     */
    public setConnection(connection: Knex): void {
        this.connection = connection;
    }

    public abstract get(id: A['id']): Promise<A>;

    public save(_aggregate: A): Promise<void> {
        return Promise.resolve();
    }
}

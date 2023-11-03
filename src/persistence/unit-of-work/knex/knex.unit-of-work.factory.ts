import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { KnexUnitOfWork } from '@momokado/persistence/unit-of-work/knex/knex.unit-of-work';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import {
    UnitOfWork,
    UnitOfWorkOptions,
} from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Inject, Injectable } from '@nestjs/common';

/**
 * A factory of Knex.js units of work.
 */
@Injectable()
export class KnexUnitOfWorkFactory extends UnitOfWorkFactory {
    /**
     * Constructor for {@link KnexUnitOfWorkFactory}.
     * @param connection A database connection.
     */
    public constructor(
        @Inject(DATABASE_CONNECTION_TOKEN)
        private readonly connection: DatabaseConnection,
    ) {
        super();
    }

    protected override async _create(
        options: UnitOfWorkOptions,
    ): Promise<UnitOfWork> {
        const transaction = await this.connection.transaction();
        const unitOfWork = new KnexUnitOfWork(
            transaction,
            this.factories,
            options,
        );
        return unitOfWork;
    }
}

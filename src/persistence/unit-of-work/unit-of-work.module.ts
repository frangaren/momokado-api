import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { KnexUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/knex/knex.unit-of-work.factory';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { Module } from '@nestjs/common';

/**
 * The unit of work module.
 */
@Module({
    imports: [DatabaseModule],
    providers: [
        { provide: UnitOfWorkFactory, useClass: KnexUnitOfWorkFactory },
    ],
    exports: [UnitOfWorkFactory],
})
export class UnitOfWorkModule {}

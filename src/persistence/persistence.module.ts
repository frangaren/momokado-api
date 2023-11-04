import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { UnitOfWorkModule } from '@momokado/persistence/unit-of-work/unit-of-work.module';
import { Module } from '@nestjs/common';

/**
 * The persistence module.
 */
@Module({
    imports: [DatabaseModule, UnitOfWorkModule],
    exports: [DatabaseModule, UnitOfWorkModule],
})
export class PersistenceModule {}

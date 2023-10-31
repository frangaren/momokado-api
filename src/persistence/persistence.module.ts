import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { Module } from '@nestjs/common';

/**
 * The persistence module.
 */
@Module({
    imports: [DatabaseModule],
})
export class PersistenceModule {}

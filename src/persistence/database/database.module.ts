import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import { ConfigurationService } from '@momokado/configuration/services/configuration.service';
import { DatabaseConnection } from '@momokado/persistence/database/database-connection';
import { createDatabaseConnection } from '@momokado/persistence/database/database-connection.factory';
import { Inject, Module, OnModuleDestroy } from '@nestjs/common';

/**
 * The database module.
 */
@Module({
    imports: [ConfigurationModule],
    providers: [
        {
            provide: DatabaseConnection,
            useFactory: (configService: ConfigurationService) =>
                createDatabaseConnection(configService.get('database')),
            inject: [ConfigurationService],
        },
    ],
    exports: [DatabaseConnection],
})
export class DatabaseModule implements OnModuleDestroy {
    /**
     * Constructor for {@link DatabaseModule}.
     * @param connection The database connection.
     */
    public constructor(
        @Inject(DatabaseConnection)
        private readonly connection: DatabaseConnection,
    ) {}

    /**
     * Performs database connection disposal on destroy.
     */
    public async onModuleDestroy(): Promise<void> {
        await this.connection.destroy();
    }
}

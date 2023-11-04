import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import {
    CONFIGURATION_SERVICE_TOKEN,
    ConfigurationService,
} from '@momokado/configuration/services/configuration.service';
import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { createDatabaseConnection } from '@momokado/persistence/database/database-connection.factory';
import { Inject, Module, OnModuleDestroy } from '@nestjs/common';

/**
 * The database module.
 */
@Module({
    imports: [ConfigurationModule],
    providers: [
        {
            provide: DATABASE_CONNECTION_TOKEN,
            useFactory: (configService: ConfigurationService) =>
                createDatabaseConnection(configService.get('database')),
            inject: [CONFIGURATION_SERVICE_TOKEN],
        },
    ],
    exports: [DATABASE_CONNECTION_TOKEN],
})
export class DatabaseModule implements OnModuleDestroy {
    /**
     * Constructor for {@link DatabaseModule}.
     * @param connection The database connection.
     */
    public constructor(
        @Inject(DATABASE_CONNECTION_TOKEN)
        private readonly connection: DatabaseConnection,
    ) {}

    /**
     * Performs database connection disposal on destroy.
     */
    public async onModuleDestroy(): Promise<void> {
        await this.connection.destroy();
    }
}

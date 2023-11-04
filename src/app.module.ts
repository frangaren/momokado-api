import { AuthenticationModule } from '@momokado/authentication/authentication.module';
import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { Module } from '@nestjs/common';

/**
 * The application module.
 */
@Module({
    imports: [
        AuthenticationModule,
        ConfigurationModule.forRoot(),
        DatabaseModule,
    ],
})
export class AppModule {}

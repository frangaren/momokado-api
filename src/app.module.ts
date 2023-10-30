import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { Module } from '@nestjs/common';

@Module({
    imports: [ConfigurationModule.forRoot(), DatabaseModule],
})
export class AppModule {}

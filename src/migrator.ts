import 'reflect-metadata';

import { MigrationsService } from '@momokado/framework/persistence/migrations/migrations.service';
import { MigratorModule } from '@momokado/migrator.module';
import { NestFactory } from '@nestjs/core';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

/**
 * Bootstraps the migrator.
 * @returns A promise that resolves when the migrator closes.
 */
async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(MigratorModule);
    app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

    const migrationsService = app.get<MigrationsService>(MigrationsService);

    await migrationsService.runAsCli();
}

void bootstrap();

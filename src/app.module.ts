import { AuthModule } from '@momokado/auth/auth.module';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { PersistenceModule, PersistenceModuleParams } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';
import { LoggerModule, Params } from 'nestjs-pino';

/**
 * The application module.
 */
@Module({
    imports: [
        LoggerModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: createLoggerModuleParams,
            inject: [IConfig],
        }),
        PersistenceModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: createPersistenceModuleParams,
            inject: [IConfig],
        }),
        AuthModule,
    ],
})
export class AppModule {}

/**
 * Creates the params to initialize the {@link LoggerModule}.
 * @param config The application config.
 * @returns The params to initialize the {@link LoggerModule}.
 */
function createLoggerModuleParams(config: IConfig): Params {
    return {
        pinoHttp: {
            transport: {
                targets: [
                    {
                        level: config.logger.level.console,
                        target: 'pino-pretty',
                        options: {
                            singleLine: true,
                        },
                    },
                    {
                        level: config.logger.level.file,
                        target: 'pino/file',
                        options: {
                            destination: config.logger.file,
                        },
                    },
                ],
            },
        },
    };
}

/**
 * Creates the params to initialize the {@link PersistenceModule}.
 * @param config The application config.
 * @returns The params to initialize the {@link PersistenceModule}.
 */
function createPersistenceModuleParams(config: IConfig): PersistenceModuleParams {
    return config.database;
}

import { ConfigModule } from '@momokado/framework/config/config.module';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { PersistenceModule, PersistenceModuleParams } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';
import { WinstonModule, WinstonModuleOptions, utilities } from 'nest-winston';
import winston from 'winston';

@Module({
    imports: [
        WinstonModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: createLoggerModuleParams,
            inject: [IConfig],
        }),
        PersistenceModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: createPersistenceModuleParams,
            inject: [IConfig],
        }),
    ],
})
export class MigratorModule {}

/**
 * Creates the params to initialize the {@link LoggerModule}.
 * @param config The application config.
 * @returns The params to initialize the {@link LoggerModule}.
 */
function createLoggerModuleParams(config: IConfig): WinstonModuleOptions {
    return {
        transports: [
            new winston.transports.Console({
                format: winston.format.combine(
                    winston.format.timestamp(),
                    winston.format.ms(),
                    utilities.format.nestLike('Momokado', { colors: true, prettyPrint: true }),
                ),
                level: config.logger.level.console,
            }),
            new winston.transports.File({
                filename: config.logger.file,
                format: winston.format.combine(
                    winston.format.timestamp(),
                    winston.format.ms(),
                    utilities.format.nestLike('Momokado', { colors: false, prettyPrint: true }),
                ),
                level: config.logger.level.file,
            }),
        ],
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

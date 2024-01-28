import { AuthModule } from '@momokado/auth/auth.module';
import { DictionaryModule } from '@momokado/dictionary/dictionary.module';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { MailModule, MailModuleParams } from '@momokado/framework/mail/mail.module';
import { PersistenceModule, PersistenceModuleParams } from '@momokado/framework/persistence/persistence.module';
import { LibraryModule } from '@momokado/library/library.module';
import { StudyModule } from '@momokado/study/study.module';
import { Module } from '@nestjs/common';
import { WinstonModule, WinstonModuleOptions, utilities } from 'nest-winston';
import { ClsModule } from 'nestjs-cls';
import winston from 'winston';

/**
 * The application module.
 */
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
        MailModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: createMailModuleParams,
            inject: [IConfig],
        }),
        ClsModule.forRoot({
            middleware: { mount: true },
        }),
        AuthModule,
        DictionaryModule,
        LibraryModule,
        StudyModule,
    ],
})
export class AppModule {}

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

/**
 * Creates the params to initialize the {@link MailModule}.
 * @param config The application config.
 * @returns The params to initialize the {@link MailModule}.
 */
function createMailModuleParams(config: IConfig): MailModuleParams {
    return {
        engine: config.mail.engine,
        host: config.mail.host,
        port: config.mail.port,
        secure: config.mail.secure,
        username: config.mail.username,
        password: config.mail.password,
        mailDefaults: {
            from: config.mail.origin,
        },
        templatesPath: 'mails',
        partialsPath: 'mails/partials',
        layoutsPath: 'mails/layouts',
    };
}

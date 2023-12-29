import { AuthModule } from '@momokado/auth/auth.module';
import { DictionaryModule } from '@momokado/dictionary/dictionary.module';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { MailModule, MailModuleParams } from '@momokado/framework/mail/mail.module';
import { PersistenceModule, PersistenceModuleParams } from '@momokado/framework/persistence/persistence.module';
import { LibraryModule } from '@momokado/library/library.module';
import { Module } from '@nestjs/common';
import { ClsModule } from 'nestjs-cls';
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

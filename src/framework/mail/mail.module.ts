import { IMailer } from '@momokado/framework/mail/mailer.protocol';
import { MockMailer, MockMailerParams } from '@momokado/framework/mail/mock.mailer';
import { SmtpMailer, SmtpMailerParams } from '@momokado/framework/mail/smtp.mailer';
import { Constructor } from '@momokado/framework/util/types/constructor';
import { DynamicModule, Global, Module, ModuleMetadata } from '@nestjs/common';

/**
 * The core implementation of IMailer.
 */
const CoreIMailer = Symbol('Core IMailer');

/**
 * The mailing engine to use.
 */
export enum MailEngine {
    MOCK = 'mock',
    SMTP = 'smtp',
}

/**
 * Error thrown when provided an unknown mail engine.
 */
export class UnknownMailEngineError extends Error {
    /**
     * Constructor for {@link UnknownMailEngineError}.
     * @param mailEngine The mail engine.
     */
    public constructor(mailEngine: string) {
        super(`unknwon mail engine: "${mailEngine}"`);
    }
}

/**
 * Internal mail module.
 */
@Global()
@Module({})
class CoreMailModule {
    protected static readonly mailers: Record<string, Constructor<IMailer>> = {
        [MailEngine.MOCK]: MockMailer,
        [MailEngine.SMTP]: SmtpMailer,
    };

    /**
     * Async factory for the root core mail module.
     * @param params The params for the factory.
     * @returns The root module for the core mail module.
     */
    public static forRootAsync(params: MailModuleAsyncParams): DynamicModule {
        return {
            module: CoreMailModule,
            imports: params.imports,
            providers: [
                ...(params.providers ?? []),
                {
                    provide: CoreIMailer,
                    useFactory: async (...args: unknown[]) => {
                        const config = await params.useFactory(...args);
                        const mailer = this.mailers[config.engine];
                        if (mailer === undefined) {
                            throw new UnknownMailEngineError(config.engine);
                        }
                        return new mailer(config);
                    },
                    inject: params.inject,
                },
            ],
            exports: [CoreIMailer],
        };
    }
}

/**
 * The module responsible for mailing.
 */
@Module({
    providers: [
        {
            provide: IMailer,
            useExisting: CoreIMailer,
        },
    ],
    exports: [IMailer],
})
export class MailModule {
    /**
     * Async factory for the root {@link MailModule}.
     * @param params The params for the factory.
     * @returns The root module for the {@link MailModule}.
     */
    public static forRootAsync(params: MailModuleAsyncParams): DynamicModule {
        return {
            module: MailModule,
            imports: [CoreMailModule.forRootAsync(params)],
            providers: [
                {
                    provide: IMailer,
                    useExisting: CoreIMailer,
                },
            ],
            exports: [IMailer],
        };
    }
}

/**
 * The options for the {@link MailModule} async factory.
 */
export interface MailModuleAsyncParams extends Pick<ModuleMetadata, 'imports' | 'providers'> {
    /**
     * Creates the params of the mail module.
     * @param args Arguments for the mail module.
     * @returns The params of the mail module.
     */
    useFactory: (...args: any[]) => MailModuleParams | Promise<MailModuleParams>;

    /**
     * Arguments to inject in the {@link useFactory} factory function.
     */
    inject?: any[];
}

/**
 * The parameters for the mail module factory.
 */
export interface MailModuleParams extends Partial<MockMailerParams>, Partial<SmtpMailerParams> {
    /**
     * The mailing engine to use.
     */
    engine: MailEngine;
}

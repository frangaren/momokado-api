import dotenv from 'dotenv';

import {
    ConfigLoadError,
    IConfig,
    IDatabaseConfig,
    ILoggerConfig,
    IMailConfig,
    IMomokadoConfig,
} from '@momokado/framework/config/config.protocol';
import { MailEngine } from '@momokado/framework/mail/mail.module';
import { DeepPartial } from '@momokado/framework/util/types/deep-partial';
import { Logger } from '@nestjs/common';
import { Duration } from 'luxon';
import { Dialect } from 'sequelize';

/**
 * An environment variable-based configuration.
 */
export class EnvironmentConfig implements DeepPartial<IConfig> {
    /**
     * The base path for the environment config.
     */
    protected static readonly BASE_ENVIRONMENT_CONFIG_PATH = '.env';

    /**
     * The default environment.
     */
    protected static readonly DEFAULT_ENVIRONMENT = 'development';

    /**
     * The logger of the component.
     */
    private readonly _logger = new Logger(EnvironmentConfig.name);

    /**
     * Shoud write log messages?
     */
    private readonly silent: boolean;

    public readonly momokado?: DeepPartial<IMomokadoConfig>;
    public readonly database?: DeepPartial<IDatabaseConfig>;
    public readonly logger?: DeepPartial<ILoggerConfig>;
    public readonly mail?: DeepPartial<IMailConfig>;

    /**
     * Constructor for {@link EnvironmentConfig}.
     */
    public constructor(config?: EnvironmentConfigOptions) {
        this.silent = config?.silent ?? false;

        this.loadEnvironmentConfig();
        this.momokado = {
            web: {
                url: process.env['MOMOKADO_WEB_URL'],
            },
            api: {
                port: process.env['MOMOKADO_API_PORT'] ? parseInt(process.env['MOMOKADO_API_PORT']) : undefined,
            },
            verificationToken: {
                queryName: process.env['MOMOKADO_VERIFICATION_TOKEN_QUERY_NAME'],
                secret: process.env['MOMOKADO_VERIFICATION_TOKEN_SECRET'],
                lifetime: process.env['MOMOKADO_VERIFICATION_TOKEN_LIFETIME']
                    ? Duration.fromMillis(parseInt(process.env['MOMOKADO_VERIFICATION_TOKEN_LIFETIME']))
                    : undefined,
            },
            accessToken: {
                cookieName: process.env['MOMOKADO_ACCESS_TOKEN_COOKIE_NAME'],
                secret: process.env['MOMOKADO_ACCESS_TOKEN_SECRET'],
                lifetime: process.env['MOMOKADO_ACCESS_TOKEN_LIFETIME']
                    ? Duration.fromMillis(parseInt(process.env['MOMOKADO_ACCESS_TOKEN_LIFETIME']))
                    : undefined,
            },
            refreshToken: {
                cookieName: process.env['MOMOKADO_REFRESH_TOKEN_COOKIE_NAME'],
                secret: process.env['MOMOKADO_REFRESH_TOKEN_SECRET'],
                lifetime: process.env['MOMOKADO_REFRESH_TOKEN_LIFETIME']
                    ? Duration.fromMillis(parseInt(process.env['MOMOKADO_REFRESH_TOKEN_LIFETIME']))
                    : undefined,
            },
            recoverToken: {
                queryName: process.env['MOMOKADO_RECOVER_TOKEN_QUERY_NAME'],
                secret: process.env['MOMOKADO_RECOVER_TOKEN_SECRET'],
                lifetime: process.env['MOMOKADO_RECOVER_TOKEN_LIFETIME']
                    ? Duration.fromMillis(parseInt(process.env['MOMOKADO_RECOVER_TOKEN_LIFETIME']))
                    : undefined,
            },
            answerCount: process.env['MOMOKADO_ANSWER_COUNT']
                ? parseInt(process.env['MOMOKADO_ANSWER_COUNT'])
                : undefined,
        };
        this.database = {
            engine: process.env['DB_ENGINE'] as Dialect,
            username: process.env['DB_USERNAME'],
            password: process.env['DB_PASSWORD'],
            host: process.env['DB_HOST'],
            port: process.env['DB_PORT'] ? parseInt(process.env['DB_PORT']) : undefined,
            name: process.env['DB_NAME'],
            storage: process.env['DB_STORAGE'],
        };
        this.logger = {
            level: {
                console: process.env['LOGGER_LEVEL_CONSOLE'],
                file: process.env['LOGGER_LEVEL_FILE'],
            },
            file: process.env['LOGGER_FILE'],
        };
        this.mail = {
            engine: process.env['MAIL_ENGINE'] as MailEngine,
            host: process.env['MAIL_HOST'],
            port: process.env['MAIL_PORT'] ? parseInt(process.env['MAIL_PORT']) : undefined,
            username: process.env['MAIL_USERNAME'],
            password: process.env['MAIL_PASSWORD'],
            origin: process.env['MAIL_ORIGIN'],
            secure: process.env['MAIL_SECURE'] ? process.env['MAIL_SECURE'] === 'true' : undefined,
        };
    }

    /**
     * Loads the environment configuration.
     * @returns The environment config.
     */
    protected loadEnvironmentConfig(): void {
        const path = this.getEnvironmentConfigPath();
        const config = dotenv.config({
            path: path,
            encoding: 'utf-8',
        });
        if (config.error) {
            this._logger.error(config.error.message, config.error.stack);
            throw new ConfigLoadError(config.error);
        }
        if (!this.silent) this._logger.log(`Loaded configuration from "${path}."`);
    }

    /**
     * Gets the path to the environment config for the current environment.
     * @returns The path to the current environment config.
     */
    protected getEnvironmentConfigPath(): string {
        const environment = this.getEnvironment();
        const basePath = EnvironmentConfig.BASE_ENVIRONMENT_CONFIG_PATH;
        const path = `${basePath}.${environment}`;
        return path;
    }

    /**
     * Returns the name of the environment.
     * @returns The name of the environment.
     */
    protected getEnvironment(): string {
        const environment = process.env['NODE_ENV'];
        return environment ?? EnvironmentConfig.DEFAULT_ENVIRONMENT;
    }
}

/**
 * The configuration options for {@link EnvironmentConfig}.
 */
export interface EnvironmentConfigOptions {
    silent?: boolean;
}

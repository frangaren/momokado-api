import dotenv from 'dotenv';

import { ConfigLoadError, IConfig, IDatabaseConfig, ILoggerConfig } from '@momokado/framework/config/config.protocol';
import { DeepPartial } from '@momokado/framework/util/types/deep-partial';
import { Logger } from '@nestjs/common';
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

    public readonly port?: number;
    public readonly database?: DeepPartial<IDatabaseConfig>;
    public readonly logger?: DeepPartial<ILoggerConfig>;

    /**
     * Constructor for {@link EnvironmentConfig}.
     */
    public constructor() {
        this.loadEnvironmentConfig();

        this.port = process.env['MOMOKADO_PORT'] ? parseInt(process.env['MOMOKADO_PORT']) : undefined;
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
        this._logger.log(`Loaded configuration from "${path}."`);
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

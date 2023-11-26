import { IConfig, IDatabaseConfig, ILoggerConfig } from '@momokado/framework/config/config.protocol';
import { DefaultConfig } from '@momokado/framework/config/default.config';
import { coalesce } from '@momokado/framework/util/coalesce';
import { DeepPartial } from '@momokado/framework/util/types/deep-partial';
import { LevelWithSilentOrString } from 'pino';

/**
 * A configuration that results from merging multiple other partial configurations. If no value is defined in any of the
 * configurations provided, the value defined in the default configuration is used.
 */
export class MultiConfig implements IConfig {
    public readonly port: number;
    public readonly database: IDatabaseConfig;
    public readonly logger: ILoggerConfig;

    /**
     * Constructor for {@link MultiConfig}.
     * @param configs The configurations to use.
     */
    public constructor(configs: DeepPartial<IConfig>[]) {
        const defaultConfig = new DefaultConfig();

        this.port = coalesce(...configs.map(config => config.port)) ?? defaultConfig.port;
        this.database = {
            engine: coalesce(...configs.map(config => config.database?.engine)) ?? defaultConfig.database.engine,
            username: coalesce(...configs.map(config => config.database?.username)) ?? defaultConfig.database.username,
            password: coalesce(...configs.map(config => config.database?.password)) ?? defaultConfig.database.password,
            host: coalesce(...configs.map(config => config.database?.host)) ?? defaultConfig.database.host,
            port: coalesce(...configs.map(config => config.database?.port)) ?? defaultConfig.database.port,
            name: coalesce(...configs.map(config => config.database?.name)) ?? defaultConfig.database.name,
            storage: coalesce(...configs.map(config => config.database?.storage)) ?? defaultConfig.database.storage,
        };
        this.logger = {
            level: {
                console: (coalesce(...configs.map(config => config.logger?.level?.console)) ??
                    defaultConfig.logger.level.console) as LevelWithSilentOrString,
                file: (coalesce(...configs.map(config => config.logger?.level?.file)) ??
                    defaultConfig.logger.level.file) as LevelWithSilentOrString,
            },
            file: coalesce(...configs.map(config => config.logger?.file)) ?? defaultConfig.logger.file,
        };
    }
}

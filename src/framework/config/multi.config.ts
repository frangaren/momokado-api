import {
    IConfig,
    IDatabaseConfig,
    ILoggerConfig,
    IMailConfig,
    IMomokadoConfig,
} from '@momokado/framework/config/config.protocol';
import { DefaultConfig } from '@momokado/framework/config/default.config';
import { coalesce } from '@momokado/framework/util/coalesce';
import { ApplyLens, PathLens } from '@momokado/framework/util/lenses';
import { DeepPartial } from '@momokado/framework/util/types/deep-partial';

/**
 * A configuration that results from merging multiple other partial configurations. If no value is defined in any of the
 * configurations provided, the value defined in the default configuration is used.
 */
export class MultiConfig implements IConfig {
    public readonly momokado: IMomokadoConfig;
    public readonly database: IDatabaseConfig;
    public readonly logger: ILoggerConfig;
    public readonly mail: IMailConfig;

    protected readonly defaultConfig: IConfig;
    protected readonly configs: DeepPartial<IConfig>[];

    /**
     * Constructor for {@link MultiConfig}.
     * @param configs The configurations to use.
     */
    public constructor(configs: DeepPartial<IConfig>[]) {
        this.defaultConfig = new DefaultConfig();
        this.configs = configs;

        this.momokado = {
            web: {
                url: this.get('momokado', 'web', 'url'),
            },
            api: {
                port: this.get('momokado', 'api', 'port'),
            },
            verificationToken: {
                queryName: this.get('momokado', 'verificationToken', 'queryName'),
                secret: this.get('momokado', 'verificationToken', 'secret'),
                lifetime: this.get('momokado', 'verificationToken', 'lifetime'),
            },
            accessToken: {
                cookieName: this.get('momokado', 'accessToken', 'cookieName'),
                secret: this.get('momokado', 'accessToken', 'secret'),
                lifetime: this.get('momokado', 'accessToken', 'lifetime'),
            },
            refreshToken: {
                cookieName: this.get('momokado', 'refreshToken', 'cookieName'),
                secret: this.get('momokado', 'refreshToken', 'secret'),
                lifetime: this.get('momokado', 'refreshToken', 'lifetime'),
            },
            recoverToken: {
                queryName: this.get('momokado', 'recoverToken', 'queryName'),
                secret: this.get('momokado', 'recoverToken', 'secret'),
                lifetime: this.get('momokado', 'recoverToken', 'lifetime'),
            },
            answerCount: this.get('momokado', 'answerCount'),
        };
        this.database = {
            engine: this.get('database', 'engine'),
            username: this.get('database', 'username'),
            password: this.get('database', 'password'),
            host: this.get('database', 'host'),
            port: this.get('database', 'port'),
            name: this.get('database', 'name'),
            storage: this.get('database', 'storage'),
        };
        this.logger = {
            level: {
                console: this.get('logger', 'level', 'console'),
                file: this.get('logger', 'level', 'file'),
            },
            file: this.get('logger', 'file'),
        };
        this.mail = {
            engine: this.get('mail', 'engine'),
            host: this.get('mail', 'host'),
            port: this.get('mail', 'port'),
            username: this.get('mail', 'username'),
            password: this.get('mail', 'password'),
            origin: this.get('mail', 'origin'),
            secure: this.get('mail', 'secure'),
        };
    }

    protected get<Path extends (number | string | symbol)[]>(...path: Path): ApplyLens<IConfig, PathLens<Path>> {
        const lens = PathLens.create(...path);
        return coalesce(...this.configs.map(lens)) ?? lens(this.defaultConfig);
    }
}

import { IConfig, IDatabaseConfig, ILoggerConfig } from '@momokado/framework/config/config.protocol';

/**
 * A default configuration.
 */
export class DefaultConfig implements IConfig {
    public readonly port: number = 3000;

    public readonly database: IDatabaseConfig = {
        engine: 'postgres',
        username: 'momokado',
        password: 'momokado',
        host: 'localhost',
        port: 5432,
        name: 'momokado',
        storage: undefined,
    };

    public readonly logger: ILoggerConfig = {
        level: {
            console: 'trace',
            file: 'info',
        },
        file: 'momokado.log',
    };
}

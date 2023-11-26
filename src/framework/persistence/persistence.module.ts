import { MigrationsModule } from '@momokado/framework/persistence/migrations/migrations.module';
import { Constructor } from '@momokado/framework/util/types/constructor';
import { DynamicModule, Logger, Module, ModuleMetadata } from '@nestjs/common';
import { SequelizeModule, SequelizeModuleOptions } from '@nestjs/sequelize';
import { Dialect } from 'sequelize';

/**
 * The persistence module.
 */
@Module({})
export class PersistenceModule {
    /**
     * The default options for the {@link SequelizeModule}.
     */
    protected static DEFAULT_OPTIONS: Partial<SequelizeModuleOptions> = {
        autoLoadModels: true,
        synchronize: false,
        ssl: true,
    };

    /**
     * Async factory for the root persistence module.
     * @param params The params for the factory.
     * @returns The root module for the persistence module.
     */
    public static forRootAsync(params: PersistenceModuleAsyncParams): DynamicModule {
        return {
            module: PersistenceModule,
            global: false,
            imports: [
                SequelizeModule.forRootAsync({
                    ...params,
                    useFactory: async (...args: unknown[]) => {
                        const logger = new Logger(PersistenceModule.name);
                        const config = await params.useFactory(...args);
                        return {
                            ...PersistenceModule.DEFAULT_OPTIONS,
                            logging: logger.verbose.bind(logger),
                            dialect: config.engine,
                            database: config.name,
                            username: config.username,
                            password: config.password,
                            host: config.host,
                            port: config.port,
                            storage: config.storage,
                        };
                    },
                }),
                MigrationsModule,
            ],
            exports: [SequelizeModule, MigrationsModule],
        };
    }

    /**
     * Factory for the persistence module for a feature.
     * @param entities The entities of the feature.
     * @returns The persistence module for the feature.
     */
    public static forFeature(entities?: Constructor[]): DynamicModule {
        return {
            module: PersistenceModule,
            global: false,
            imports: [SequelizeModule.forFeature(entities)],
            exports: [SequelizeModule],
        };
    }
}

/**
 * The options for the persistence module async factory.
 */
export interface PersistenceModuleAsyncParams extends Pick<ModuleMetadata, 'imports' | 'providers'> {
    /**
     * Creates the URI of the database.
     * @param args Arguments for the factory.
     * @returns The URI of the database.
     */
    useFactory: (...args: any[]) => PersistenceModuleParams | Promise<PersistenceModuleParams>;

    /**
     * Arguments to inject in the {@link useFactory} factory function.
     */
    inject?: any[];
}

/**
 * The options for the persistence module factory.
 */
export interface PersistenceModuleParams {
    /**
     * The database engine.
     */
    readonly engine: Dialect;

    /**
     * The username of the database.
     */
    readonly username?: string;

    /**
     * The password of the database.
     */
    readonly password?: string;

    /**
     * The host of the database.
     */
    readonly host?: string;

    /**
     * The port of the database.
     */
    readonly port?: number;

    /**
     * The name of the database.
     */
    readonly name?: string;

    /**
     * The path of the database (in Sqlite).
     */
    readonly storage?: string;
}

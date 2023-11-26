import { LevelWithSilentOrString } from 'pino';
import { Dialect } from 'sequelize';

/**
 * The configuration interface.
 */
export interface IConfig {
    /**
     * The port the application is running in.
     */
    readonly port: number;

    /**
     * The settings for the database.
     */
    readonly database: IDatabaseConfig;

    /**
     * The settings for the logger.
     */
    readonly logger: ILoggerConfig;
}

export const IConfig: unique symbol = Symbol('IConfig');

/**
 * The config for the database.
 */
export interface IDatabaseConfig {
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

/**
 * The config for the logger.
 */
export interface ILoggerConfig {
    /**
     * The level of logging.
     */
    readonly level: ILoggerLevelConfig;

    /**
     * The log file.
     */
    readonly file: string;
}

/**
 * The config for the logger level.
 */
export interface ILoggerLevelConfig {
    /**
     * In console.
     */
    readonly console: LevelWithSilentOrString;

    /**
     * In file.
     */
    readonly file: LevelWithSilentOrString;
}

/**
 * Error thrown when the configuration cannot be loaded.
 */
export class ConfigLoadError extends Error {
    /**
     * Constructor for {@link ConfigLoadError}.
     * @param cause The cause of the error.
     */
    public constructor(cause?: Error) {
        super('could not load configuration', { cause: cause });
    }
}

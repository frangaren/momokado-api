import { MailEngine } from '@momokado/framework/mail/mail.module';
import { Duration } from 'luxon';
import { Dialect } from 'sequelize';

/**
 * The configuration interface.
 */
export interface IConfig {
    /**
     * The settings for Momokado.
     */
    readonly momokado: IMomokadoConfig;

    /**
     * The settings for the database.
     */
    readonly database: IDatabaseConfig;

    /**
     * The settings for the logger.
     */
    readonly logger: ILoggerConfig;

    /**
     * The settings for the mailer.
     */
    readonly mail: IMailConfig;
}

export const IConfig: unique symbol = Symbol('IConfig');

/**
 * The config for Momokado.
 */
export interface IMomokadoConfig {
    /**
     * The options related to the web.
     */
    readonly web: IMomokadoWebConfig;

    /**sss
     * The options related to the API.
     */
    readonly api: IMomokadoApiConfig;

    /**
     * The settings for the verification token.
     */
    readonly verificationToken: IQueryTokenConfig;

    /**
     * The settings for the refresh token.
     */
    readonly refreshToken: ICookieTokenConfig;

    /**
     * The settings for the access token.
     */
    readonly accessToken: ICookieTokenConfig;

    /**
     * The settings for the recover token.
     */
    readonly recoverToken: IQueryTokenConfig;

    /**
     * The number of answers in questions.
     */
    readonly answerCount: number;
}

/**
 * The config for Momokado web client.
 */
export interface IMomokadoWebConfig {
    /**
     * The URL of the Momokado web client.
     */
    readonly url: string;
}

/**
 * The config for the Momokado API server.
 */
export interface IMomokadoApiConfig {
    /**
     * The port of the Momokado API server.
     */
    readonly port: number;
}

/**
 * The config for a Momokado token.
 */
export interface ITokenConfig {
    /**
     * The secret used to sign the token.
     */
    readonly secret: string;

    /**
     * The lifetime of the token in seconds.
     */
    readonly lifetime: Duration;
}

/**
 * The config for a Momokado token that is stored in a cookie.
 */
export interface ICookieTokenConfig extends ITokenConfig {
    readonly cookieName: string;
}

export interface IQueryTokenConfig extends ITokenConfig {
    readonly queryName: string;
}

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
    readonly console: string;

    /**
     * In file.
     */
    readonly file: string;
}

/**
 * The config for the mailer.
 */
export interface IMailConfig {
    /**
     * The mailing engine to use.
     */
    readonly engine: MailEngine;

    /**
     * The host for SMTP.
     */
    readonly host?: string;

    /**
     * The port for SMTP.
     */
    readonly port?: number;

    /**
     * The username for SMTP.
     */
    readonly username?: string;

    /**
     * The password for SMTP.
     */
    readonly password?: string;

    /**
     * The default origin of mails.
     */
    readonly origin: string;

    /**
     * Should use SSL?
     */
    readonly secure?: boolean;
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

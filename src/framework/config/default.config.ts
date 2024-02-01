import {
    IConfig,
    IDatabaseConfig,
    ILoggerConfig,
    IMailConfig,
    IMomokadoConfig,
} from '@momokado/framework/config/config.protocol';
import { MailEngine } from '@momokado/framework/mail/mail.module';
import { Duration } from 'luxon';

/**
 * A default configuration.
 */
export class DefaultConfig implements IConfig {
    public readonly momokado: IMomokadoConfig = {
        web: {
            url: 'https://momokado.com/',
        },
        api: {
            port: 3000,
        },
        verificationToken: {
            queryName: 'verification_token',
            secret: 'KBtfL3JfS5Gr2tV7YAVAbbLzuigmPK3F',
            lifetime: Duration.fromDurationLike({ days: 2 }),
        },
        accessToken: {
            cookieName: 'access_token',
            secret: 'gvinJxkjWPDcJHVyExVwI2OOjogxPKjK',
            lifetime: Duration.fromDurationLike({ minutes: 5 }),
        },
        refreshToken: {
            cookieName: 'refresh_token',
            secret: 'KLNWwrY1SJT5tGqyGndAMLbO3cwgQcSR',
            lifetime: Duration.fromDurationLike({ month: 1 }),
        },
        recoverToken: {
            queryName: 'recover_token',
            secret: 'jcFlc2UxkpaOrSL8PqSzM3ZpsnDYVuwL',
            lifetime: Duration.fromDurationLike({ minutes: 30 }),
        },
        answerCount: 3,
    };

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

    public readonly mail: IMailConfig = {
        engine: MailEngine.MOCK,
        origin: 'momo@momokado.com',
        secure: true,
    };
}

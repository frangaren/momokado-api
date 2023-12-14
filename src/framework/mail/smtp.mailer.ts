import { AbstractMailer } from '@momokado/framework/mail/abstract.mailer';
import { Mail } from '@momokado/framework/mail/mail';
import { IMailer, MailerParams } from '@momokado/framework/mail/mailer.protocol';
import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import hbs, { NodemailerExpressHandlebarsOptions } from 'nodemailer-express-handlebars';
import { PluginFunction } from 'nodemailer/lib/mailer';
import { LoggerLevel, Logger as NodemailerLogger } from 'nodemailer/lib/shared';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

/**
 * A SMTP mailer.
 */
@Injectable()
export class SmtpMailer extends AbstractMailer implements IMailer {
    /**
     * The logger for the {@link SmtpMailer}.
     */
    protected readonly logger = new Logger(SmtpMailer.name);

    /**
     * The transporter.
     */
    protected transporter: Transporter;

    /**
     * Constructor for {@link SmtpMailer}.
     * @param params The params for the SMTP mailer.
     */
    public constructor(params: SmtpMailerParams) {
        super(params);
        this.transporter = this.createTransporter(params);
    }

    private createTransporter(params: SmtpMailerParams): Transporter {
        const options: SMTPTransport.Options = {
            host: params.host,
            port: params.port,
            secure: params.secure,
            auth: {
                user: params.username,
                pass: params.password,
            },
            logger: new NodemailerLoggerAdapter(this.logger),
            debug: true,
        };
        const transporter = nodemailer.createTransport(options);

        const templateEngine = this.createTemplateEngine(params);
        transporter.use('compile', templateEngine);

        return transporter;
    }

    private createTemplateEngine(params: SmtpMailerParams): PluginFunction {
        const options: NodemailerExpressHandlebarsOptions = {
            viewEngine: {
                partialsDir: params.partialsPath,
                layoutsDir: params.layoutsPath,
                defaultLayout: 'default',
                extname: '.hbs',
            },
            viewPath: params.templatesPath,
            extName: '.hbs',
        };
        const handlebars = hbs(options);
        return handlebars;
    }

    public async send(mail: Mail): Promise<void> {
        await this.transporter.sendMail(mail);
    }
}

/**
 * The parameters for a SMTP mailer.
 */
export interface SmtpMailerParams extends MailerParams {
    /**
     * The host of the SMTP server.
     */
    host: string;

    /**
     * The port of the SMTP server.
     */
    port: number;

    /**
     * Should use an SSL connection?
     */
    secure: boolean;

    /**
     * Username for the STMP server.
     */
    username: string;

    /**
     * Password for the SMTP server.
     */
    password: string;
}

class NodemailerLoggerAdapter implements NodemailerLogger {
    /**
     * The underlying logger to use.
     */
    private logger: Logger;

    /**
     * Constructor for {@link NodemailerLoggerAdapter}.
     * @param logger The logger to use.
     */
    public constructor(logger: Logger) {
        this.logger = logger;
    }

    public level(_level: LoggerLevel): void {
        throw new Error('cannot change log level');
    }

    public trace(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.verbose(message, ...params, undefined);
    }

    public debug(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.debug(message, ...params, undefined);
    }

    public info(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.log(message, ...params, undefined);
    }

    public warn(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.warn(message, ...params, undefined);
    }

    public error(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.error(message, ...params, undefined, undefined);
    }

    public fatal(message: any, ...params: any[]): void {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        this.logger.fatal(message, ...params, undefined);
    }
}

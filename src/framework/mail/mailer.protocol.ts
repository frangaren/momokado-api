import { Mail } from '@momokado/framework/mail/mail';
import { MailBuilder } from '@momokado/framework/mail/mail.builder';

/**
 * A service responsible of sending mails.
 */
export interface IMailer {
    /**
     * Creates a mail builder.
     * @returns A mail builder.
     */
    createMail(): MailBuilder;

    /**
     * Sends a mail.
     * @param mail A mail.
     */
    send(mail: Mail): Promise<void> | void;
}

export const IMailer = Symbol('IMailer');

/**
 * The default parameters for a mailer.
 */
export interface MailerParams {
    /**
     * The path to the templates directory.
     */
    templatesPath: string;

    /**
     * The path to the partials directory.
     */
    partialsPath: string;

    /**
     * The path to the layouts directory.
     */
    layoutsPath: string;

    /**
     * Mail default values.
     */
    mailDefaults: Partial<Mail>;
}

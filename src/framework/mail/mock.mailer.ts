import { AbstractMailer } from '@momokado/framework/mail/abstract.mailer';
import { Mail } from '@momokado/framework/mail/mail';
import { IMailer, MailerParams } from '@momokado/framework/mail/mailer.protocol';
import { matches } from '@momokado/framework/util/matches';
import { Injectable, Logger } from '@nestjs/common';

/**
 * A mock mailer.
 */
@Injectable()
export class MockMailer extends AbstractMailer implements IMailer {
    /**
     * The logger for the {@link MockMailer}.
     */
    protected readonly logger = new Logger(MockMailer.name);

    /**
     * The list of mails sent using this mailer.
     */
    protected readonly mailHistory: Mail[] = [];

    /**
     * Constructro for {@link MockMailer}.
     * @param params The params for the mock mailer.
     */
    public constructor(params: MockMailerParams) {
        super(params);
    }

    public send(mail: Mail): void {
        this.logger.log(mail);
        this.mailHistory.push(mail);
    }

    /**
     * Finds the mails that match a query.
     * @param query A query.
     * @returns A list of mails that match a query.
     */
    public find(query?: Partial<Mail>): Readonly<Mail>[] {
        return this.mailHistory.filter(mail => matches(query, mail));
    }

    /**
     * Finds the most recent mail that matches a query.
     * @param query A query.
     * @returns A mail that matches a query or `undefined` if no mail matches.
     */
    public findOne(query?: Partial<Mail>): Readonly<Mail> | undefined {
        return this.mailHistory.reverse().find(mail => matches(query, mail));
    }

    /**
     * Finds the most recent mail.
     * @returns The most recent sent mail.
     */
    public last(): Readonly<Mail> | undefined {
        return this.mailHistory[this.mailHistory.length - 1];
    }

    /**
     * Empties the mail history.
     */
    public clear(): void {
        this.mailHistory.splice(0);
    }
}

/**
 * The parameters for a mock mock mailer.
 */
export interface MockMailerParams extends MailerParams {}

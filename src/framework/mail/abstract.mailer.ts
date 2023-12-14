import { Mail } from '@momokado/framework/mail/mail';
import { MailBuilder } from '@momokado/framework/mail/mail.builder';
import { IMailer, MailerParams } from '@momokado/framework/mail/mailer.protocol';

/**
 * An abstract mailer.
 */
export abstract class AbstractMailer implements IMailer {
    /**
     * The default values for mails.
     */
    private mailDefaults: Partial<Mail>;

    /**
     * Constructor for {@link AbstractMailer}.
     * @param params The parameters for constructing the mailer.
     */
    public constructor(params: MailerParams) {
        this.mailDefaults = params.mailDefaults;
    }

    public createMail(): MailBuilder {
        return MailBuilder.withDefaults(this.mailDefaults);
    }

    public abstract send(mail: Mail): Promise<void> | void;
}

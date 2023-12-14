import { Email, Mail } from '@momokado/framework/mail/mail';

export class MailBuilder {
    /**
     * The email of origin of the mail.
     */
    protected _from?: Email;

    /**
     * The emails of destination of the mail.
     */
    protected _to: Email[] = [];

    /**
     * The carbon copy emails to add to the mail.
     */
    protected _cc: Email[] = [];

    /**
     * The blind carbon copy emails to add to the mail.
     */
    protected _bcc: Email[] = [];

    /**
     * The subject of the mail.
     */
    protected _subject?: string;

    /**
     * The template of the mail.
     */
    protected _template?: string;

    /**
     * The context variables to fill in the template.
     */
    protected _context = new Map<string, any>();

    /**
     * Creates an empty mail builder.
     * @returns An instance of {@link MailBuilder}.
     */
    public static empty(): MailBuilder {
        const builder = new MailBuilder();
        return builder;
    }

    /**
     * Creates a mail builder with some default values.
     * @param defaults The default values for the mail.
     * @returns A mail builder with the default values.
     */
    public static withDefaults(defaults: Partial<Mail>): MailBuilder {
        const builder = new MailBuilder();
        builder._from = defaults.from;
        builder._to = [...(defaults.to ?? [])];
        builder._cc = [...(defaults.cc ?? [])];
        builder._bcc = [...(defaults.bcc ?? [])];
        builder._subject = defaults.subject;
        builder._template = defaults.template;
        for (const [key, value] of Object.entries(defaults.context ?? {})) {
            builder._context.set(key, value);
        }
        return builder;
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected constructor() {}

    /**
     * Sets the address of the origin of the mail.
     * @param email The origin address of the mail.
     * @returns This.
     */
    public from(email: Email): this;

    /**
     * Sets the address and name of the origin of the mail.
     * @param email The origin address of the mail.
     * @param name The name of the origin of the mail.
     * @returns This.
     */
    public from(email: string, name?: string): this;

    public from(email: string | Email, name?: string): this {
        if (typeof email === 'object') {
            this._from = email;
        } else {
            this._from = this.buildEmail(email, name);
        }
        return this;
    }

    /**
     * Adds a destination address to the mail.
     * @param email A destination address.
     * @returns This.
     */
    public to(email: Email): this;

    /**
     * Adds a destination address and name of mail.
     * @param email A destination address.
     * @param name The name of the destination.
     * @returns This.
     */
    public to(email: string, name?: string): this;

    /**
     * Adds a list of destinations to the mail.
     * @param emails A list of destination addresses.
     * @returns This.
     */
    public to(emails: Email[]): this;

    public to(emailOrEmails: string | Email | Email[], name?: string): this {
        if (typeof emailOrEmails === 'object') {
            if (emailOrEmails instanceof Array) {
                const emails = emailOrEmails;
                this._to.push(...emails);
            } else {
                const email = emailOrEmails;
                this._to.push(email);
            }
        } else {
            const email = emailOrEmails;
            this._to.push(this.buildEmail(email, name));
        }
        return this;
    }

    /**
     * Adds a carbon copy address to the mail.
     * @param email A carbon copy address.
     * @returns This.
     */
    public cc(email: Email): this;

    /**
     * Adds a carbon copy address and name of mail.
     * @param email A carbon copy address.
     * @param name The name of the carbon copy.
     * @returns This.
     */
    public cc(email: string, name?: string): this;

    /**
     * Adds a list of carbon copy addresses to the mail.
     * @param emails A list of carbon copy addresses.
     * @returns This.
     */
    public cc(emails: Email[]): this;

    public cc(emailOrEmails: string | Email | Email[], name?: string): this {
        if (typeof emailOrEmails === 'object') {
            if (emailOrEmails instanceof Array) {
                const emails = emailOrEmails;
                this._cc.push(...emails);
            } else {
                const email = emailOrEmails;
                this._cc.push(email);
            }
        } else {
            const email = emailOrEmails;
            this._cc.push(this.buildEmail(email, name));
        }
        return this;
    }

    /**
     * Adds a blind carbon copy address to the mail.
     * @param email A blind carbon copy address.
     * @returns This.
     */
    public bcc(email: Email): this;

    /**
     * Adds a blind carbon copy address and name of mail.
     * @param email A blind carbon copy address.
     * @param name The name of the blind carbon copy.
     * @returns This.
     */
    public bcc(email: string, name?: string): this;

    /**
     * Adds a list of blind carbon copy addresses to the mail.
     * @param emails A list of blind carbon copy addresses.
     * @returns This.
     */
    public bcc(emails: Email[]): this;

    public bcc(emailOrEmails: string | Email | Email[], name?: string): this {
        if (typeof emailOrEmails === 'object') {
            if (emailOrEmails instanceof Array) {
                const emails = emailOrEmails;
                this._bcc.push(...emails);
            } else {
                const email = emailOrEmails;
                this._bcc.push(email);
            }
        } else {
            const email = emailOrEmails;
            this._bcc.push(this.buildEmail(email, name));
        }
        return this;
    }

    /**
     * Sets the subject of the mail.
     * @param subject The subject of the mail.
     * @returns This.
     */
    public subject(subject: string): this {
        this._subject = subject;
        return this;
    }

    /**
     * Sets the template of the mail.
     * @param template The template of the mail.
     * @returns This.
     */
    public template(template: string): this {
        this._template = template;
        return this;
    }

    /**
     * Adds the value for a key in the context.
     * @param key The key to set.
     * @param value The value for the context.
     * @returns This.
     */
    public set<T>(key: string, value: T): this;

    /**
     * Adds the values of a record to the context.
     * @param values A record of values.
     * @returns This.
     */
    public set(values: Record<string, any>): this;

    public set<T>(keyOrValues: string | Record<string, any>, value?: T): this {
        if (typeof keyOrValues === 'object') {
            const values = keyOrValues;
            for (const [key, value] of Object.entries(values)) {
                this._context.set(key, value);
            }
        } else {
            const key = keyOrValues;
            this._context.set(key, value);
        }
        return this;
    }

    /**
     * Builds the mail.
     * @returns The mail.
     */
    public build(): Mail {
        if (this._from === undefined) {
            throw new TypeError('a mail must have at least one origin');
        }
        if (this._to.length === 0) {
            throw new TypeError('a mail must have at least one destination');
        }
        if (this._subject === undefined) {
            throw new TypeError('a mail must have a subject');
        }
        if (this._template === undefined) {
            throw new TypeError('a mail must use a template');
        }
        return {
            from: this._from,
            to: this._to,
            cc: this._cc,
            bcc: this._bcc,
            subject: this._subject,
            template: this._template,
            context: this.buildContext(this._context),
        };
    }

    /**
     * Builds a partial mail.
     * @returns A partial mail.
     */
    public buildPartial(): Partial<Mail> {
        return {
            from: this._from,
            to: this._to,
            cc: this._cc,
            bcc: this._bcc,
            subject: this._subject,
            template: this._template,
            context: this.buildContext(this._context),
        };
    }

    /**
     * Builds an email from an address an a name.
     * @param address The address.
     * @param name The name.
     * @returns A email for the address and name.
     */
    protected buildEmail(address: string, name?: string): Email {
        if (name === undefined) {
            return address;
        }
        return { name, address };
    }

    /**
     * Builds the context of a mail.
     * @param context The context.
     * @returns The context of a mail.
     */
    protected buildContext(context: Map<string, any>): Record<string, any> {
        return Object.fromEntries(context.entries());
    }
}

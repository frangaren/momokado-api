/**
 * A mail.
 */
export interface Mail {
    /**
     * The email of origin of the mail.
     */
    from: Email;

    /**
     * The emails of destination of the mail.
     */
    to: Email[];

    /**
     * The carbon copy emails to add to the mail.
     */
    cc?: Email[];

    /**
     * The blind carbon copy emails to add to the mail.
     */
    bcc?: Email[];

    /**
     * The subject of the mail.
     */
    subject: string;

    /**
     * The template of the mail.
     */
    template: string;

    /**
     * The context variables to fill in the template.
     */
    context: Record<string, any>;
}

/**
 * An email.
 */
export type Email = string | NamedEmail;

/**
 * An email with a name.
 */
interface NamedEmail {
    name: string;
    address: string;
}

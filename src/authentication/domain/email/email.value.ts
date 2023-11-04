import { GuardError } from '@momokado/domain-driven-design/domain/value/guard-error.domain-error';
import { Primitive } from '@momokado/domain-driven-design/domain/value/primitive/primitive.value';
import { isEmail } from 'class-validator';

/**
 * An email.
 */
export class Email extends Primitive<string> {
    /**
     * Allow utf-8 characters in emails.
     */
    public static readonly ALLOW_UTF8 = false;

    /**
     * Require TLDs in emails.
     */
    public static readonly REQUIRE_TLD = true;

    /**
     * Ignore the maximum email length defined in the standard.
     */
    public static readonly IGNORE_MAX_LENGTH = false;

    /**
     * Allow IPs as domains.
     */
    public static readonly ALLOW_IP_DOMAIN = false;

    /**
     * Enable extra validation that may block standard-compliant addresses.
     */
    public static readonly DOMAIN_SPECIFIC_VALIDATION = true;

    protected static override validate(value: string): boolean {
        const requirements = {
            allow_display_name: false,
            require_display_name: false,
            allow_utf8_local_part: this.ALLOW_UTF8,
            require_tld: this.REQUIRE_TLD,
            ignore_max_length: this.IGNORE_MAX_LENGTH,
            allow_ip_domain: this.ALLOW_IP_DOMAIN,
            domain_specific_validation: this.DOMAIN_SPECIFIC_VALIDATION,
            host_blacklist: [],
            blacklisted_chars: '',
        };
        return isEmail(value, requirements);
    }

    protected static override createGuardError(value: string): GuardError {
        return new InvalidEmailError(value);
    }
}

/**
 * An error thrown when the value provided to `Email.from` is an invalid email.
 */
export class InvalidEmailError extends GuardError {
    /**
     * Constructor for {@link InvalidEmailError}.
     * @param value The invalid value.
     */
    public constructor(value: string) {
        super(`expected an email, got '${value}'`);
    }
}

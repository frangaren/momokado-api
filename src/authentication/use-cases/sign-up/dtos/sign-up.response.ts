import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case/use-case-response.dto';

/**
 * A response from the sign up use case.
 */
export class SignUpResponse implements UseCaseResponse {
    /**
     * The id of the account created.
     */
    public id: string;

    /**
     * The email of the account created.
     */
    public email: string;

    /**
     * Creates a {@link SignUpResponse} from an account.
     */
    public static from(account: Account): SignUpResponse {
        const id = account.id.value;
        const email = account.email.value;
        return new SignUpResponse(id, email);
    }

    /**
     * Constructor for {@link SignUpResponse}.
     * @param id Id of the account.
     * @param email Email of the account.
     */
    public constructor(id: string, email: string) {
        this.id = id;
        this.email = email;
    }
}

import { UseCaseResponse } from '@momokado/domain-driven-design/application/use-case-response.dto';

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
     * Constructor for {@link SignUpResponse}.
     * @param id Id of the account.
     * @param email Email of the account.
     */
    public constructor(id: string, email: string) {
        this.id = id;
        this.email = email;
    }
}

/**
 * The response of retrieving an account.
 */
export interface RetrieveAccountResponse {
    /**
     * The id of the account.
     */
    id: number;

    /**
     * The email of the account.
     */
    email: string;

    /**
     * Is the account verified?
     */
    isVerified: boolean;
}

import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { Repository } from '@momokado/persistence/repository/repository';

/**
 * A repository of accounts.
 */
export interface AccountRepository extends Repository<Account> {
    /**
     * Checks if there exists an account with the provided {@link email}.
     * @param email The email to find.
     * @returns Promise that resolves to `true` if some account exists with
     * {@link email}, `false` otherwise.
     */
    existsWithEmail(email: Email): Promise<boolean>;
}

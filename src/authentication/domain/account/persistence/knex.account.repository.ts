import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { DbAccount } from '@momokado/authentication/domain/account/persistence/account.db-entity';
import { AccountRepository } from '@momokado/authentication/domain/account/persistence/account.repository';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { deleted } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import { KnexRepository } from '@momokado/persistence/repository/knex/knex.repository';
import { AggregateRootNotFoundError } from '@momokado/persistence/repository/repository';
import { Knex } from 'knex';

/**
 * A Knex.js repository for accounts.
 */
export class KnexAccountRepository
    extends KnexRepository<Account>
    implements AccountRepository
{
    public async existsWithEmail(email: Email): Promise<boolean> {
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            this.connection('accounts');
        const results = await accounts()
            .where('email', email.value)
            .limit(1)
            .select();
        return results.length > 0;
    }

    public override async get(id: AccountId): Promise<Account> {
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            this.connection('accounts');
        const results = await accounts()
            .where('id', id.value)
            .limit(1)
            .select();
        const account = results[0];
        if (account === undefined) {
            throw new AggregateRootNotFoundError(Account, id);
        }
        return DbAccount.fromDatabase(account);
    }

    public override async save(account: Account): Promise<void> {
        await super.save(account);
        const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
            this.connection('accounts');
        if (account[deleted]) {
            await accounts().where('id', account.id.value).delete();
        } else {
            const data = DbAccount.toDatabase(account);
            await accounts()
                .insert(data)
                .onConflict('id')
                .merge(['email', 'password_hash']);
        }
    }
}

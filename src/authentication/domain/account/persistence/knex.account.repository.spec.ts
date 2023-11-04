import {
    Account,
    AccountId,
} from '@momokado/authentication/domain/account/account.aggregate-root';
import { DbAccount } from '@momokado/authentication/domain/account/persistence/account.db-entity';
import { KnexAccountRepository } from '@momokado/authentication/domain/account/persistence/knex.account.repository';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { ConfigurationModule } from '@momokado/configuration/configuration.module';
import { deleted } from '@momokado/domain-driven-design/domain/entity/aggregate-root.supertype';
import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { DatabaseModule } from '@momokado/persistence/database/database.module';
import { AggregateRootNotFoundError } from '@momokado/persistence/repository/repository';
import { Test, TestingModule } from '@nestjs/testing';
import { Knex } from 'knex';

describe('KnexAccountRepository', () => {
    let module: TestingModule;
    let database: DatabaseConnection;
    let repository: KnexAccountRepository;

    beforeEach(async () => {
        module = await Test.createTestingModule({
            imports: [ConfigurationModule.forRoot(), DatabaseModule],
            providers: [
                {
                    provide: KnexAccountRepository,
                    useFactory: (connection: DatabaseConnection) => {
                        const repository = new KnexAccountRepository();
                        repository.setConnection(connection);
                        return repository;
                    },
                    inject: [DATABASE_CONNECTION_TOKEN],
                },
            ],
        }).compile();
        await module.init();

        database = module.get<DatabaseConnection>(DATABASE_CONNECTION_TOKEN);
        repository = module.get(KnexAccountRepository);
    });

    afterEach(async () => {
        await module.close();

        jest.restoreAllMocks();
    });

    describe('existsWithEmail(email)', () => {
        it('should return false if no account exists with the given email', async () => {
            const exists = await repository.existsWithEmail(
                Email.from('someone@test.momokado.com'),
            );

            expect(exists).toBeFalsy();
        });

        it('should return true if an account exists with the given email', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);

            await accounts().insert({
                id: id.value,
                email: email.value,
                password_hash: passwordHash.value,
            });

            const exists = await repository.existsWithEmail(
                Email.from('someone@test.momokado.com'),
            );

            await accounts().where('id', id.value).delete();

            expect(exists).toBeTruthy();
        });
    });

    describe('get(id)', () => {
        it('should throw if no aggregate root exists with the given id', async () => {
            const id = AccountId.generate();

            await expect(() => repository.get(id)).rejects.toThrow(
                AggregateRootNotFoundError,
            );
        });

        it('should return the aggregate root with the given id if it exists', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);

            await accounts().insert({
                id: id.value,
                email: email.value,
                password_hash: passwordHash.value,
            });

            const account = await repository.get(id);

            await accounts().where('id', id.value).delete();

            const expectedAccount = new Account(id, email, passwordHash);

            expect(account).toStrictEqual(expectedAccount);
        });
    });

    describe('save(account)', () => {
        it('should create an account if it does not exist', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);
            const originalAccount = new Account(id, email, passwordHash);

            await repository.save(originalAccount);

            const dbAccounts = await accounts().where('id', id.value).select();

            await accounts().where('id', id.value).delete();

            expect(dbAccounts).toHaveLength(1);

            const dbAccount = dbAccounts[0]!;
            const reconstructedAccount = DbAccount.fromDatabase(dbAccount);

            expect(reconstructedAccount).toStrictEqual(originalAccount);
        });

        it('should update an account if it does exist', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);

            await accounts().insert({
                id: id.value,
                email: email.value,
                password_hash: passwordHash.value,
            });

            const modifiedEmail = Email.from('modified@test.momokado.com');
            const modifiedAccount = new Account(
                id,
                modifiedEmail,
                passwordHash,
            );

            await repository.save(modifiedAccount);

            const dbAccounts = await accounts().where('id', id.value).select();

            await accounts().where('id', id.value).delete();

            expect(dbAccounts).toHaveLength(1);

            const dbAccount = dbAccounts[0]!;
            const reconstructedAccount = DbAccount.fromDatabase(dbAccount);

            expect(reconstructedAccount).toStrictEqual(modifiedAccount);
        });

        it('should delete an account if it does exist and `[deleted]` is marked', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);
            const account = new Account(id, email, passwordHash);

            await accounts().insert({
                id: id.value,
                email: email.value,
                password_hash: passwordHash.value,
            });

            jest.spyOn(account, deleted, 'get').mockReturnValue(true);
            await repository.save(account);

            const dbAccounts = await accounts().where('id', id.value).select();

            expect(dbAccounts).toHaveLength(0);
        });

        it('should do nothing if an account does not exist and `[deleted]` is marked', async () => {
            const accounts = (): Knex.QueryBuilder<DbAccount, DbAccount[]> =>
                database('accounts');

            const id = AccountId.generate();
            const email = Email.from('someone@test.momokado.com');
            const password = Password.from('#o3znAX4igUrn%');
            const passwordHash = await PasswordHash.fromHashed(password);
            const account = new Account(id, email, passwordHash);

            jest.spyOn(account, deleted, 'get').mockReturnValue(true);
            await repository.save(account);

            const dbAccounts = await accounts().where('id', id.value).select();

            expect(dbAccounts).toHaveLength(0);
        });
    });
});

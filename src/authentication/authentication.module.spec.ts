import { AuthenticationModule } from '@momokado/authentication/authentication.module';
import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { KnexAccountRepository } from '@momokado/authentication/domain/account/persistence/knex.account.repository';
import { MockUnitOfWorkFactory } from '@momokado/persistence/unit-of-work/__mocks__/mock.unit-of-work.factory';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { Test } from '@nestjs/testing';

jest.mock('@momokado/persistence/database/database.module');
jest.mock('@momokado/persistence/unit-of-work/unit-of-work.module');

describe('AuthenticationModule', () => {
    it('should be defined', () => {
        expect(AuthenticationModule).toBeDefined();
    });

    it('should register a repository for `Account`', async () => {
        const module = await Test.createTestingModule({
            imports: [AuthenticationModule],
        }).compile();
        await module.init();

        const unitOfWorkFactory =
            module.get<MockUnitOfWorkFactory>(UnitOfWorkFactory);

        const repositoryFactory = unitOfWorkFactory.factories.get(Account);

        expect(repositoryFactory).toBeDefined();

        const repository = await repositoryFactory!();

        expect(repository).toBeInstanceOf(KnexAccountRepository);

        await module.close();
    });
});

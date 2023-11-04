import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { KnexAccountRepository } from '@momokado/authentication/domain/account/persistence/knex.account.repository';
import { SignUpController } from '@momokado/authentication/use-cases/sign-up/sign-up.controller';
import { SignUp } from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { PersistenceModule } from '@momokado/persistence/persistence.module';
import { UnitOfWorkFactory } from '@momokado/persistence/unit-of-work/unit-of-work.factory.supertype';
import { Inject, Module, OnApplicationBootstrap } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

/**
 * The authentication module.
 */
@Module({
    imports: [PersistenceModule],
    controllers: [SignUpController],
    providers: [SignUp],
})
export class AuthenticationModule implements OnApplicationBootstrap {
    @Inject()
    private readonly unitOfWorkFactory!: UnitOfWorkFactory;

    @Inject()
    private readonly moduleRef!: ModuleRef;

    public onApplicationBootstrap(): void {
        this.unitOfWorkFactory.registerRepositoryFor(Account, () =>
            this.moduleRef.create(KnexAccountRepository),
        );
    }
}

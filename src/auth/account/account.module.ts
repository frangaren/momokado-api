import { AccountController } from '@momokado/auth/account/account.controller';
import { Account } from '@momokado/auth/account/account.model';
import { AccountRepository, IAccountRepository } from '@momokado/auth/account/account.repository';
import { AccountService } from '@momokado/auth/account/account.service';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';

/**
 * The account module.
 */
@Module({
    imports: [PersistenceModule.forFeature([Account])],
    controllers: [AccountController],
    providers: [{ provide: IAccountRepository, useClass: AccountRepository }, AccountService],
})
export class AccountModule {}

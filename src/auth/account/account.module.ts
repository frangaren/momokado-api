import { AccountController } from '@momokado/auth/account/account.controller';
import { Account } from '@momokado/auth/account/account.model';
import { AccountRepository, IAccountRepository } from '@momokado/auth/account/account.repository';
import { AccountService } from '@momokado/auth/account/account.service';
import { VerificationTokenModule } from '@momokado/auth/verification-token/verification-token.module';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { MailModule } from '@momokado/framework/mail/mail.module';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';

/**
 * The account module.
 */
@Module({
    imports: [PersistenceModule.forFeature([Account]), MailModule, VerificationTokenModule, ConfigModule],
    controllers: [AccountController],
    providers: [{ provide: IAccountRepository, useClass: AccountRepository }, AccountService],
})
export class AccountModule {}

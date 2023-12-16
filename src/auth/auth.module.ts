import { AccountController } from '@momokado/auth/controllers/account.controller';
import { Account } from '@momokado/auth/models/account.model';
import { AccountRepository, IAccountRepository } from '@momokado/auth/repositories/account.repository';
import { AccountService } from '@momokado/auth/services/account.service';
import {
    IVerificationTokenService,
    createVerificationTokenService,
} from '@momokado/auth/services/verification-token.service';
import { EmailAndPasswordStrategy } from '@momokado/auth/strategies/email-and-password.strategy';
import { VerificationTokenStrategy } from '@momokado/auth/strategies/verification-token.strategy';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { IConfig } from '@momokado/framework/config/config.protocol';
import { MailModule } from '@momokado/framework/mail/mail.module';
import { PersistenceModule } from '@momokado/framework/persistence/persistence.module';
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';

/**
 * The auth module.
 */
@Module({
    imports: [
        ConfigModule,
        MailModule,
        PassportModule.register({ session: false }),
        PersistenceModule.forFeature([Account]),
    ],
    controllers: [AccountController],
    providers: [
        AccountService,
        EmailAndPasswordStrategy,
        { provide: IAccountRepository, useClass: AccountRepository },
        {
            provide: IVerificationTokenService,
            useFactory: createVerificationTokenService,
            inject: [IConfig],
        },
        VerificationTokenStrategy,
    ],
})
export class AuthModule {}

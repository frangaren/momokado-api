import { AccountController } from '@momokado/auth/controllers/account.controller';
import { Account } from '@momokado/auth/models/account.model';
import { AccountRepository, IAccountRepository } from '@momokado/auth/repositories/account.repository';
import { IAccessTokenService, createAccessTokenService } from '@momokado/auth/services/access-token.service';
import { AccountService } from '@momokado/auth/services/account.service';
import { IRecoverTokenService, createRecoverTokenService } from '@momokado/auth/services/recover-token.service';
import { IRefreshTokenService, createRefreshTokenService } from '@momokado/auth/services/refresh-token.service';
import {
    IVerificationTokenService,
    createVerificationTokenService,
} from '@momokado/auth/services/verification-token.service';
import { AccessTokenStrategy } from '@momokado/auth/strategies/access-token.strategy';
import { CredentialsStrategy } from '@momokado/auth/strategies/credentials.strategy';
import { RecoverTokenStrategy } from '@momokado/auth/strategies/recover-token.strategy';
import { RefreshTokenStrategy } from '@momokado/auth/strategies/refresh-token.strategy';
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
        AccessTokenStrategy,
        AccountService,
        CredentialsStrategy,
        {
            provide: IAccessTokenService,
            useFactory: createAccessTokenService,
            inject: [IConfig],
        },
        { provide: IAccountRepository, useClass: AccountRepository },
        {
            provide: IRecoverTokenService,
            useFactory: createRecoverTokenService,
            inject: [IConfig],
        },
        {
            provide: IRefreshTokenService,
            useFactory: createRefreshTokenService,
            inject: [IConfig],
        },
        {
            provide: IVerificationTokenService,
            useFactory: createVerificationTokenService,
            inject: [IConfig],
        },
        RecoverTokenStrategy,
        RefreshTokenStrategy,
        VerificationTokenStrategy,
    ],
})
export class AuthModule {}

import {
    IVerificationTokenService,
    VerificationTokenService,
} from '@momokado/auth/verification-token/verification-token.service';
import { ConfigModule } from '@momokado/framework/config/config.module';
import { Module } from '@nestjs/common';

/**
 * The verification token module.
 */
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: IVerificationTokenService,
            useClass: VerificationTokenService,
        },
    ],
    exports: [IVerificationTokenService],
})
export class VerificationTokenModule {}

import { AccountModule } from '@momokado/auth/account/account.module';
import { Module } from '@nestjs/common';

/**
 * The auth module.
 */
@Module({
    imports: [AccountModule],
})
export class AuthModule {}

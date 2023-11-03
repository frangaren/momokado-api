import { BcryptHasher } from '@momokado/authentication/domain/password-hash/bcrypt/bcrypt-hasher.domain-service';
import { PASSWORD_HASHER_TOKEN } from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { SignUpController } from '@momokado/authentication/use-cases/sign-up/sign-up.controller';
import { SignUp } from '@momokado/authentication/use-cases/sign-up/sign-up.use-case';
import { Module } from '@nestjs/common';

/**
 * The authentication module.
 */
@Module({
    controllers: [SignUpController],
    providers: [
        SignUp,
        { provide: PASSWORD_HASHER_TOKEN, useClass: BcryptHasher },
    ],
})
export class AuthenticationModule {}

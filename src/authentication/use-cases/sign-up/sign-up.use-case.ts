import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { AccountRepository } from '@momokado/authentication/domain/account/persistence/account.repository';
import { Email } from '@momokado/authentication/domain/email/email.value';
import {
    PASSWORD_HASHER_TOKEN,
    PasswordHasher,
} from '@momokado/authentication/domain/password-hash/password-hasher.domain-service';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.request';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import { UseCase } from '@momokado/domain-driven-design/application/use-case/use-case.supertype';
import { UnitOfWork } from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Inject, Injectable } from '@nestjs/common';

/**
 * Account sign up use case.
 */
@Injectable()
export class SignUp extends UseCase<SignUpRequest, SignUpResponse> {
    /**
     * Constructor for {@link SignUp}.
     * @param passwordHasher A password hasher.
     */
    public constructor(
        @Inject(PASSWORD_HASHER_TOKEN)
        private readonly passwordHasher: PasswordHasher,
    ) {
        super();
    }

    protected async _execute(
        request: SignUpRequest,
        unitOfWork: UnitOfWork,
    ): Promise<SignUpResponse> {
        const accounts: AccountRepository =
            await unitOfWork.getRepositoryFor(Account);

        const email = Email.from(request.email);
        const password = Password.from(request.password);
        const passwordHash = await this.passwordHasher.hash(password);

        // TODO: Handle repeated emails gracefully.

        const newAccount = Account.signUp(email, passwordHash);

        await accounts.save(newAccount);

        return SignUpResponse.from(newAccount);
    }
}

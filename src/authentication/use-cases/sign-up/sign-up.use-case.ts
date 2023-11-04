import { Account } from '@momokado/authentication/domain/account/account.aggregate-root';
import { AccountRepository } from '@momokado/authentication/domain/account/persistence/account.repository';
import { Email } from '@momokado/authentication/domain/email/email.value';
import { PasswordHash } from '@momokado/authentication/domain/password-hash/password-hash.value';
import { Password } from '@momokado/authentication/domain/password/password.value';
import { SignUpRequest } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.request';
import { SignUpResponse } from '@momokado/authentication/use-cases/sign-up/dtos/sign-up.response';
import { ApplicationError } from '@momokado/domain-driven-design/application/application-error.supertype';
import { UseCase } from '@momokado/domain-driven-design/application/use-case/use-case.supertype';
import { UnitOfWork } from '@momokado/persistence/unit-of-work/unit-of-work.supertype';
import { Injectable } from '@nestjs/common';

/**
 * Account sign up use case.
 */
@Injectable()
export class SignUp extends UseCase<SignUpRequest, SignUpResponse> {
    protected async _execute(
        request: SignUpRequest,
        unitOfWork: UnitOfWork,
    ): Promise<SignUpResponse> {
        const accountRepository: AccountRepository =
            await unitOfWork.getRepositoryFor(Account);

        const email = Email.from(request.email);
        const password = Password.from(request.password);
        const passwordHash = await PasswordHash.fromHashed(password);

        // TODO: Handle repeated emails gracefully.
        if (await accountRepository.existsWithEmail(email)) {
            throw new EmailAlreadyExistsError(email);
        }

        const newAccount = Account.signUp(email, passwordHash);

        await accountRepository.save(newAccount);

        return SignUpResponse.from(newAccount);
    }
}

/**
 * An error thrown when an account already exists with an specified email.
 */
export class EmailAlreadyExistsError extends ApplicationError {
    /**
     * Constructor for {@link EmailAlreadyExistsError}.
     * @param email The email.
     */
    public constructor(email: Email) {
        super(`an account already exists with email '${email.value}'`);
    }
}

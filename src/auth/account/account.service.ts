import { Account } from '@momokado/auth/account/account.model';
import { IAccountRepository } from '@momokado/auth/account/account.repository';
import { SignUpRequest } from '@momokado/auth/account/dtos/sign-up-request.dto';
import { SignUpResponse } from '@momokado/auth/account/dtos/sign-up-response.dto';
import { Inject, Injectable } from '@nestjs/common';

/**
 * The service responsible of managing accounts.
 */
@Injectable()
export class AccountService {
    /**
     * Constructor for {@link AccountService}.
     * @param accountRepository An instance of {@link AccountRepository}.
     */
    public constructor(@Inject(IAccountRepository) private accountRepository: IAccountRepository) {}

    /**
     * Signs up a new account.
     * @param request A sign up request.
     * @returns A sign up response.
     */
    public async signUp(request: SignUpRequest): Promise<SignUpResponse> {
        const email = request.email;
        const password = request.password;

        const existingAccount = await this.accountRepository.findByEmail(email);
        if (existingAccount) {
            //TODO: Handle existing accounts gracefully.
        }

        const newAccount = await Account.signUp(email, password);
        const newAccountId = await this.accountRepository.save(newAccount);

        return {
            id: newAccountId,
        };
    }
}

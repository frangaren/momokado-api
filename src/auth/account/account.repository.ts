import { Account } from '@momokado/auth/account/account.model';
import {
    EntityNotFound,
    IRepository,
    IRepositoryOptions,
    getRepositoryOptionsOrDefault,
} from '@momokado/framework/scaffold/repository';
import { Injectable } from '@nestjs/common';

/**
 * The interface of a repository for accounts.
 */
export interface IAccountRepository extends IRepository<Account> {
    /**
     * Finds an account by its email.
     * @param email The email of the account.
     * @returns An account with the provided email or null if none exists.
     */
    findByEmail(email: string, options?: IRepositoryOptions): Promise<Account | null>;
}

export const IAccountRepository = Symbol('IAccountRepository');

/**
 * The implementation of a repository for accounts.
 */
@Injectable()
export class AccountRepository implements IAccountRepository {
    public async findByEmail(email: string, options?: IRepositoryOptions | undefined): Promise<Account | null> {
        options = getRepositoryOptionsOrDefault(options);
        const entity = await Account.findOne({
            where: { email: email },
            ...options,
        });
        return entity;
    }

    public async get(id: number, options?: IRepositoryOptions | undefined): Promise<Account> {
        options = getRepositoryOptionsOrDefault(options);
        const entity = await Account.findByPk(id, options);
        if (!entity) {
            throw new EntityNotFound('account', id);
        }
        return entity;
    }

    public async save(entity: Account, options?: IRepositoryOptions | undefined): Promise<number> {
        options = getRepositoryOptionsOrDefault(options);
        const savedEntity = await entity.save(options);
        return savedEntity.id;
    }
}

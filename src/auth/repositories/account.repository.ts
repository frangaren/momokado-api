import { Account } from '@momokado/auth/models/account.model';
import { AbstractRepository } from '@momokado/framework/scaffold/abstract.repository';
import { EntityNotFoundError, IRepository, IRepositoryOptions } from '@momokado/framework/scaffold/repository.protocol';
import { Injectable } from '@nestjs/common';

/**
 * The interface of a repository for accounts.
 */
export interface IAccountRepository extends IRepository<Account> {
    /**
     * Finds an account by its email.
     * @param email The email of the account.
     * @param options The options for the repository.
     * @returns An account with the provided email or null if none exists.
     */
    findByEmail(email: string, options?: IRepositoryOptions): Promise<Account | null>;
}

export const IAccountRepository = Symbol('IAccountRepository');

/**
 * The implementation of a repository for accounts.
 */
@Injectable()
export class AccountRepository extends AbstractRepository<Account> implements IAccountRepository {
    public async findByEmail(email: string, options?: IRepositoryOptions | undefined): Promise<Account | null> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Account.findOne({
            where: { email: email.toLowerCase() },
            ...sequelizeOptions,
        });
        return entity;
    }

    public override async get(id: number, options?: IRepositoryOptions | undefined): Promise<Account> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const entity = await Account.findByPk(id, sequelizeOptions);
        if (!entity) {
            throw new EntityNotFoundError('account', id);
        }
        return entity;
    }

    public override async save(entity: Account, options?: IRepositoryOptions | undefined): Promise<number> {
        const sequelizeOptions = this.getSequelizeOptions(options);
        const savedEntity = await entity.save(sequelizeOptions);
        return savedEntity.id;
    }
}

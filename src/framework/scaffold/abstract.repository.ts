import { ICurrentTransactionProvider } from '@momokado/framework/persistence/current-transaction.provider.protocol';
import {
    IRepository,
    IRepositoryOptions,
    getRepositoryOptionsOrDefault,
} from '@momokado/framework/scaffold/repository.protocol';
import { Inject } from '@nestjs/common';
import { Transaction, Transactionable } from 'sequelize';

/**
 * A base implementation of a repository.
 */
export abstract class AbstractRepository<M> implements IRepository<M> {
    /**
     * An instance of {@link ICurrentTransactionProvider}.
     */
    @Inject(ICurrentTransactionProvider)
    private currentTransactionProvider!: ICurrentTransactionProvider;

    protected getTransaction(options?: IRepositoryOptions): Transaction | undefined {
        let transaction = options?.transaction;
        if (transaction === 'request') {
            transaction = this.currentTransactionProvider.getCurrentTransaction();
        }
        return transaction;
    }

    protected getSequelizeOptions(options?: IRepositoryOptions): Transactionable {
        options = getRepositoryOptionsOrDefault(options);
        const transaction = this.getTransaction(options);
        return {
            transaction,
        };
    }

    public abstract get(id: number, options?: IRepositoryOptions | undefined): Promise<M>;

    public abstract save(entity: M, options?: IRepositoryOptions | undefined): Promise<number>;
}

import { ICurrentTransactionProvider } from '@momokado/framework/persistence/current-transaction.provider.protocol';
import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { Transaction } from 'sequelize';

/**
 * The symbol for the transaction of the current request in the {@link ClsService}.
 */
export const CURRENT_REQUEST_TRANSACTION = Symbol('Transaction');

/**
 * Provides the transaction for the current request.
 */
@Injectable()
export class ClsCurrentTransactionProvider implements ICurrentTransactionProvider {
    /**
     * Constructor for {@link ClsCurrentTransactionProvider}.
     * @param cls An instance of {@link ClsService}.
     */
    public constructor(private readonly cls: ClsService) {}

    /**
     * Gets the transaction for the current request.
     * @returns The transaction for the current request.
     */
    public getCurrentTransaction(): Transaction | undefined {
        const transaction: Transaction | undefined = this.cls.get(CURRENT_REQUEST_TRANSACTION);
        return transaction;
    }
}

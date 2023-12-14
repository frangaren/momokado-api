import { Transaction } from 'sequelize';

/**
 * A service that provides a transaction.
 */
export interface ICurrentTransactionProvider {
    /**
     * Retrieves the current transaction.
     */
    getCurrentTransaction(): Transaction | undefined;
}

export const ICurrentTransactionProvider: unique symbol = Symbol('ICurrenTransactionProvider');

import { CURRENT_REQUEST_TRANSACTION } from '@momokado/framework/persistence/cls.current-transaction.provider';
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { ClsService } from 'nestjs-cls';
import { Observable, catchError, concatMap } from 'rxjs';
import { Sequelize } from 'sequelize';

/**
 * An interceptor that creates a transaction for each request, commits it if the request succeeds, or rollbacks it if
 * the request fails.
 */
@Injectable()
export class TransactionInterceptor<T = any> implements NestInterceptor<T, T> {
    /**
     * Constructor for {@link TransactionInterceptor}.
     * @param sequelize The Sequelize database connection.
     * @param cls An instance of the {@link ClsService}.
     */
    public constructor(
        @InjectConnection()
        private readonly sequelize: Sequelize,
        private readonly cls: ClsService,
    ) {}

    /**
     * Intercepts a request and creates a transaction around it. If the request fails, the transaction is rollbacked. If
     * the request succeeds, the transaction is committed.
     * @param _context The execution context.
     * @param next The next callback.
     * @returns A promise of an observable.
     */
    public async intercept(_context: ExecutionContext, next: CallHandler): Promise<Observable<T>> {
        const transaction = await this.sequelize.transaction();
        this.cls.set(CURRENT_REQUEST_TRANSACTION, transaction);

        return next.handle().pipe(
            concatMap<T, Promise<T>>(async value => {
                await transaction.commit();
                return value;
            }),
            catchError<T, Promise<never>>(async error => {
                await transaction.rollback();
                throw error;
            }),
        );
    }
}

import { createInjectionToken } from '@momokado/util/nestjs/tokens/injection-token.factory';
import knex from 'knex';

/**
 * A database connection.
 */
export type DatabaseConnection<
    TRecord extends object = object,
    TResult = unknown[],
> = knex.Knex<TRecord, TResult>;

/**
 * The token for the {@link DatabaseConnection}.
 */
export const DATABASE_CONNECTION_TOKEN =
    createInjectionToken('DatabaseConnection');

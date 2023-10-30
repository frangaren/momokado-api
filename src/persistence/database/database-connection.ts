import knex from 'knex';

/**
 * A database connection.
 */
export type DatabaseConnection<
    TRecord extends {} = any,
    TResult = any[],
> = knex.Knex<TRecord, TResult>;

export const DatabaseConnection = Symbol('DatabaseConnection');

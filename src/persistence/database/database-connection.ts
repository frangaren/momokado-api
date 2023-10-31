import knex from 'knex';

/**
 * A database connection.
 */
export type DatabaseConnection<
    TRecord extends object = object,
    TResult = unknown[],
> = knex.Knex<TRecord, TResult>;

export const DatabaseConnection = Symbol('DatabaseConnection');

import 'reflect-metadata';

import { IsInt, Min } from 'class-validator';

/**
 * The configuration for the database pool.
 */

export class PoolConfiguration {
    /**
     * Minimum number of connections.
     */
    @IsInt()
    @Min(0)
    public readonly min!: number;

    /**
     * Maximum number of connections.
     */
    @IsInt()
    @Min(1)
    public readonly max!: number;
}

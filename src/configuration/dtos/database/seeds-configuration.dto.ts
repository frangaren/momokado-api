import 'reflect-metadata';

import { IsNotEmpty, IsString } from 'class-validator';

/**
 * The configuration for the seeds.
 */

export class SeedsConfiguration {
    /**
     * The directory where the seeds are located.
     */
    @IsString()
    @IsNotEmpty()
    public readonly directory!: string;
}

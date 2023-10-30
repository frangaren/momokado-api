import 'reflect-metadata';

import { IsNotEmpty, IsString } from 'class-validator';

/**
 * The configuration for the migrations.
 */
export class MigrationsConfiguration {
    /**
     * The name of the table where to store the applied migrations.
     */
    @IsString()
    @IsNotEmpty()
    public readonly tableName!: string;

    /**
     * The directory where the migrations are located.
     */
    @IsString()
    @IsNotEmpty()
    public readonly directory!: string;
}

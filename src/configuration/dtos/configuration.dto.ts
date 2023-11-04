import 'reflect-metadata';

import { DatabaseConfiguration } from '@momokado/configuration/dtos/database/database-configuration.dto';
import { Type } from 'class-transformer';
import {
    IsInt,
    IsNotEmpty,
    IsNotEmptyObject,
    Max,
    Min,
    ValidateNested,
} from 'class-validator';

/**
 * The configuration of the application.
 */
export class Configuration {
    /**
     * Application's HTTP server port.
     */
    @IsInt()
    @Min(0)
    @Max(65_535)
    @IsNotEmpty()
    public port!: number;

    /**
     * The configuration for the database.
     */
    @Type(() => DatabaseConfiguration)
    @IsNotEmptyObject()
    @ValidateNested()
    public readonly database!: DatabaseConfiguration;
}

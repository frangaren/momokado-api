import 'reflect-metadata';

import { MigrationsConfiguration } from '@momokado/configuration/dtos/database/migrations-configuration.dto';
import { PoolConfiguration } from '@momokado/configuration/dtos/database/pool-configuration.dto';
import { SeedsConfiguration } from '@momokado/configuration/dtos/database/seeds-configuration.dto';
import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsFQDN,
    IsInt,
    IsNotEmpty,
    IsNotEmptyObject,
    IsOptional,
    IsString,
    Max,
    Min,
    ValidateNested,
} from 'class-validator';

/**
 * The configuration for the database.
 */
export class DatabaseConfiguration {
    /**
     * Database client to use.
     */
    @IsString()
    @IsNotEmpty()
    public readonly client!: string;

    /**
     * Database name.
     */
    @IsString()
    @IsNotEmpty()
    public readonly name!: string;

    /**
     * User for the database.
     */
    @IsString()
    @IsNotEmpty()
    public readonly user!: string;

    /**
     * Password for the database.
     */
    @IsString()
    @IsNotEmpty()
    public readonly password!: string;

    /**
     * Host for the database.
     */
    @IsFQDN({
        require_tld: false,
        allow_underscores: true,
        allow_trailing_dot: false,
        allow_numeric_tld: true,
        allow_wildcard: false,
    })
    @IsOptional()
    public readonly host: string = 'localhost';

    /**
     * Port for the database.
     */
    @IsInt()
    @Min(0)
    @Max(65_535)
    @IsOptional()
    public readonly port: number = 5432;

    /**
     * Database pool settings.
     */
    @Type(() => PoolConfiguration)
    @IsNotEmptyObject()
    @ValidateNested()
    public readonly pool!: PoolConfiguration;

    /**
     * Migrations settings.
     */
    @Type(() => MigrationsConfiguration)
    @IsNotEmptyObject()
    @ValidateNested()
    public readonly migrations!: MigrationsConfiguration;

    /**
     * Seeds settings.
     */
    @Type(() => SeedsConfiguration)
    @IsNotEmptyObject()
    @ValidateNested()
    public readonly seeds!: SeedsConfiguration;

    /**
     * Is debug mode enabled?
     */
    @IsBoolean()
    @IsOptional()
    public readonly debug = false;
}

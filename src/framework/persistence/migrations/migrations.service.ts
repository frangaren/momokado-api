import 'ts-node/register';

import { Injectable, Logger } from '@nestjs/common';
import { QueryInterface } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { SequelizeStorage, Umzug } from 'umzug';

/**
 * The service responsible of migrations.
 */
@Injectable()
export class MigrationsService {
    /**
     * The {@link Umzug} instance.
     */
    private umzug: Umzug<QueryInterface>;

    /**
     * The logger for the {@link MigrationsService}.
     */
    private logger = new Logger(MigrationsService.name);

    /**
     * Constructor for {@link MigrationsService}.
     * @param sequelize An instance of {@link Sequelize}.
     */
    public constructor(sequelize: Sequelize) {
        const logger = {
            info: this.logger.log.bind(this.logger),
            warn: this.logger.warn.bind(this.logger),
            error: this.logger.error.bind(this.logger),
            debug: this.logger.debug.bind(this.logger),
        };

        this.umzug = new Umzug({
            migrations: {
                glob: 'migrations/*.ts',
            },
            context: sequelize.getQueryInterface(),
            storage: new SequelizeStorage({ sequelize }),
            logger: logger,
            create: {
                folder: 'migrations',
            },
        });
    }

    /**
     * Runs the migrations.
     */
    public async up(): Promise<void> {
        await this.umzug.up();
    }

    /**
     * Runs the migration cli.
     */
    public async runAsCli(): Promise<void> {
        await this.umzug.runAsCLI();
    }
}

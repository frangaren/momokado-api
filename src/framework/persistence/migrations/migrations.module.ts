import { MigrationsService } from '@momokado/framework/persistence/migrations/migrations.service';
import { Module, OnModuleInit } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

/**
 * The module responsible for migrations.
 */
@Module({
    imports: [SequelizeModule.forFeature()],
    providers: [
        {
            provide: MigrationsService,
            useClass: MigrationsService,
        },
    ],
})
export class MigrationsModule implements OnModuleInit {
    /**
     * Constructor for {@link MigrationsModule}.
     * @param migrationsService An instance of the {@link MigrationsService}.
     */
    public constructor(private migrationsService: MigrationsService) {}

    public async onModuleInit(): Promise<void> {
        await this.migrationsService.up();
    }
}

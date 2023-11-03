import {
    DATABASE_CONNECTION_TOKEN,
    DatabaseConnection,
} from '@momokado/persistence/database/database-connection';
import { Module } from '@nestjs/common';
import { mock } from 'jest-mock-extended';

@Module({
    providers: [
        {
            provide: DATABASE_CONNECTION_TOKEN,
            useValue: mock<DatabaseConnection>(),
        },
    ],
    exports: [DATABASE_CONNECTION_TOKEN],
})
export class DatabaseModule {}

import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = async ({ context }) => {
    await context.addColumn('accounts', 'verified', {
        type: DataType.BOOLEAN(),
        allowNull: false,
        defaultValue: false,
    });
};

export const down: MigrationFn<QueryInterface> = async ({ context }) => {
    await context.removeColumn('accounts', 'verified');
};

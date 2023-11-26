import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = async ({ context }) => {
    await context.createTable('accounts', {
        id: {
            type: DataType.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
        },
        email: {
            type: DataType.STRING(254),
            unique: true,
            allowNull: false,
        },
        password_hash: {
            type: DataType.STRING(60),
            allowNull: false,
        },
        created_at: {
            type: DataType.DATE,
            allowNull: false,
        },
        updated_at: {
            type: DataType.DATE,
            allowNull: false,
        },
    });
    await context.addIndex('accounts', ['email'], { name: 'email_index' });
};

export const down: MigrationFn<QueryInterface> = async ({ context }) => {
    await context.removeIndex('accounts', 'email_index');
    await context.dropTable('accounts');
};

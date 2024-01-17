import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = async ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.createTable(
            'accounts',
            {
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
            },
            { transaction },
        );
        await context.addIndex('accounts', ['email'], { name: 'accounts__email__index', transaction });
    });
};

export const down: MigrationFn<QueryInterface> = async ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeIndex('accounts', 'accounts__email__index', { transaction });
        await context.dropTable('accounts', { transaction });
    });
};

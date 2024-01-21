import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.createTable(
            'kanji_meanings',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                kanji_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'kanjis',
                        key: 'id',
                    },
                },
                meaning: {
                    type: DataType.TEXT,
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
        await context.addIndex('kanji_meanings', ['kanji_id'], {
            name: 'kanji_meanings__kanji_id__index',
            transaction,
        });

        await context.createTable(
            'kanji_readings',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                kanji_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'kanjis',
                        key: 'id',
                    },
                },
                reading: {
                    type: DataType.TEXT,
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
        await context.addIndex('kanji_readings', ['kanji_id'], {
            name: 'kanji_readings__kanji_id__index',
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeIndex('kanji_readings', 'kanji_readings__kanji_id__index', { transaction });
        await context.dropTable('kanji_readings', { transaction });

        await context.removeIndex('kanji_meanings', 'kanji_meanings__kanji_id__index', { transaction });
        await context.dropTable('kanji_meanings', { transaction });
    });
};

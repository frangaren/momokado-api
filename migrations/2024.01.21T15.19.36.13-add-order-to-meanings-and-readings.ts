import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.addColumn(
            'kanji_meanings',
            'order',
            {
                type: DataType.INTEGER,
                allowNull: false,
            },
            { transaction },
        );
        await context.addColumn(
            'kanji_readings',
            'order',
            {
                type: DataType.INTEGER,
                allowNull: false,
            },
            { transaction },
        );
        await context.changeColumn(
            'kanji_readings',
            'reading',
            {
                type: DataType.STRING(256),
                allowNull: false,
            },
            { transaction },
        );

        await context.addColumn(
            'word_meanings',
            'order',
            {
                type: DataType.INTEGER,
                allowNull: false,
            },
            { transaction },
        );
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeColumn('word_meanings', 'order', { transaction });

        await context.changeColumn(
            'kanji_readings',
            'reading',
            {
                type: DataType.TEXT,
                allowNull: false,
            },
            { transaction },
        );
        await context.removeColumn('kanji_readings', 'order', { transaction });
        await context.removeColumn('kanji_meanings', 'order', { transaction });
    });
};

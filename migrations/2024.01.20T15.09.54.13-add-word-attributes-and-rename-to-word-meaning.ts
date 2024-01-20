import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.addColumn(
            'words',
            'reading',
            {
                type: DataType.STRING(256),
                allowNull: false,
            },
            { transaction },
        );

        await context.removeIndex('meanings', 'meanings__word_id__index', { transaction });
        await context.renameTable('meanings', 'word_meanings', { transaction });
        await context.addIndex('word_meanings', ['word_id'], { name: 'word_meanings__word_id__index', transaction });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeIndex('word_meanings', 'word_meanings__word_id__index', { transaction });
        await context.renameTable('word_meanings', 'meanings', { transaction });
        await context.addIndex('meanings', ['word_id'], { name: 'meanings__word_id__index', transaction });

        await context.removeColumn('words', 'reading', { transaction });
    });
};

import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.createTable(
            'words',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                word: {
                    type: DataType.STRING(256),
                    unique: true,
                    allowNull: false,
                },
                document: {
                    type: DataType.TSVECTOR,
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
        await context.addIndex('words', ['document'], { name: 'words__document__index', transaction });
        await context.createTable(
            'meanings',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                word_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'words',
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
        await context.addIndex('meanings', ['word_id'], { name: 'meanings__word_id__index', transaction });
        await context.createTable(
            'kanjis',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                kanji: {
                    type: DataType.STRING(256),
                    unique: true,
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
        await context.addIndex('kanjis', ['kanji'], { name: 'kanjis__kanji__index', transaction });
        await context.createTable(
            'kanji_occurrences',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                word_id: {
                    type: DataType.INTEGER,
                    autoIncrement: true,
                    allowNull: false,
                    references: {
                        model: 'words',
                        key: 'id',
                    },
                },
                kanji_id: {
                    type: DataType.INTEGER,
                    autoIncrement: true,
                    allowNull: false,
                    references: {
                        model: 'kanjis',
                        key: 'id',
                    },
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
        await context.addIndex('kanji_occurrences', ['word_id'], {
            name: 'kanji_occurrences__word_id__index',
            transaction,
        });
        await context.addIndex('kanji_occurrences', ['kanji_id'], {
            name: 'kanji_occurrences__kanji_id__index',
            transaction,
        });
        await context.addConstraint('kanji_occurrences', {
            type: 'unique',
            name: 'kanji_occurrences__word_id__kanji_id__unique_constraint',
            fields: ['word_id', 'kanji_id'],
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeConstraint('kanji_occurrences', 'kanji_occurrences__word_id__kanji_id__unique_constraint', {
            transaction,
        });
        await context.removeIndex('kanji_occurrences', 'kanji_occurrences__kanji_id__index', { transaction });
        await context.removeIndex('kanji_occurrences', 'kanji_occurrences__word_id__index', { transaction });
        await context.dropTable('kanji_occurrences', { transaction });
        await context.removeIndex('kanjis', 'kanjis__kanji__index', { transaction });
        await context.dropTable('kanjis', { transaction });
        await context.removeIndex('meanings', 'meanings__word_id__index', { transaction });
        await context.dropTable('meanings', { transaction });
        await context.removeIndex('words', 'words__document__index', { transaction });
        await context.dropTable('words', { transaction });
    });
};

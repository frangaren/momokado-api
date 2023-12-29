import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.addColumn(
            'accounts',
            'is_admin',
            {
                type: DataType.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            { transaction },
        );
        await context.renameColumn('accounts', 'verified', 'is_verified', { transaction });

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
            'library_words',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                owner_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'accounts',
                        key: 'id',
                    },
                },
                word_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'words',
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
        await context.addIndex('library_words', ['owner_id'], { name: 'library_words__owner_id__index', transaction });
        await context.addIndex('library_words', ['owner_id', 'word_id'], {
            name: 'library_words__owner_id__word_id__index',
            transaction,
        });
        await context.addConstraint('library_words', {
            name: 'library_words__owner_id__word_id__unique_constraint',
            type: 'unique',
            fields: ['owner_id', 'word_id'],
            transaction,
        });

        await context.createTable(
            'library_kanjis',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                owner_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'accounts',
                        key: 'id',
                    },
                },
                kanji_id: {
                    type: DataType.INTEGER,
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
        await context.addIndex('library_kanjis', ['owner_id'], {
            name: 'library_kanjis__owner_id__index',
            transaction,
        });
        await context.addIndex('library_kanjis', ['owner_id', 'kanji_id'], {
            name: 'library_kanjis__owner_id__kanji_id__index',
            transaction,
        });
        await context.addConstraint('library_kanjis', {
            name: 'library_kanjis__owner_id__kanji_id__unique_constraint',
            type: 'unique',
            fields: ['owner_id', 'kanji_id'],
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeConstraint('library_kanjis', 'library_kanjis__owner_id__kanji_id__unique_constraint', {
            transaction,
        });
        await context.removeIndex('library_kanjis', 'library_kanjis__owner_id__kanji_id__index', { transaction });
        await context.removeIndex('library_kanjis', 'library_kanjis__owner_id__index', { transaction });
        await context.dropTable('library_kanjis', { transaction });

        await context.removeConstraint('library_words', 'library_words__owner_id__word_id__unique_constraint', {
            transaction,
        });
        await context.removeIndex('library_words', 'library_words__owner_id__word_id__index', { transaction });
        await context.removeIndex('library_words', 'library_words__owner_id__index', { transaction });
        await context.dropTable('library_words', { transaction });

        await context.removeIndex('kanjis', 'kanjis__kanji__index', { transaction });
        await context.dropTable('kanjis', { transaction });

        await context.removeIndex('meanings', 'meanings__word_id__index', { transaction });
        await context.dropTable('meanings', { transaction });

        await context.dropTable('words', { transaction });

        await context.renameColumn('accounts', 'is_verified', 'verified', { transaction });
        await context.removeColumn('accounts', 'is_admin', { transaction });
    });
};

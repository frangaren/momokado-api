import { QueryInterface, literal } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.createTable(
            'decks',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                name: {
                    type: DataType.STRING(256),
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
        await context.addIndex('decks', ['owner_id'], { name: 'decks__owner_id__index', transaction });

        await context.sequelize.query('CREATE SEQUENCE cards__sequence;', { transaction });

        await context.createTable(
            'kanji_cards',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: false,
                    defaultValue: literal("nextval('cards__sequence')"),
                    allowNull: false,
                },
                deck_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'decks',
                        key: 'id',
                    },
                    onDelete: 'CASCADE',
                },
                content_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'kanjis',
                        key: 'id',
                    },
                },
                order: {
                    type: DataType.INTEGER,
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
        await context.addIndex('kanji_cards', ['deck_id'], { name: 'kanji_cards__deck_id__index', transaction });
        await context.addConstraint('kanji_cards', {
            name: 'kanji_cards__deck_id__content_id__unique_constraint',
            type: 'unique',
            fields: ['deck_id', 'content_id'],
            transaction,
        });

        await context.createTable(
            'word_cards',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: false,
                    defaultValue: literal("nextval('cards__sequence')"),
                    allowNull: false,
                },
                deck_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'decks',
                        key: 'id',
                    },
                    onDelete: 'CASCADE',
                },
                content_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'words',
                        key: 'id',
                    },
                },
                order: {
                    type: DataType.INTEGER,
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
        await context.addIndex('word_cards', ['deck_id'], { name: 'word_cards__deck_id__index', transaction });
        await context.addConstraint('word_cards', {
            name: 'word_cards__deck_id__content_id__unique_constraint',
            type: 'unique',
            fields: ['deck_id', 'content_id'],
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeConstraint('word_cards', 'word_cards__deck_id__content_id__unique_constraint', {
            transaction,
        });
        await context.removeIndex('word_cards', 'word_cards__deck_id__index', { transaction });
        await context.dropTable('word_cards', { transaction });

        await context.removeConstraint('kanji_cards', 'kanji_cards__deck_id__content_id__unique_constraint', {
            transaction,
        });
        await context.removeIndex('kanji_cards', 'kanji_cards__deck_id__index', { transaction });
        await context.dropTable('kanji_cards', { transaction });

        await context.sequelize.query('DROP SEQUENCE IF EXISTS cards__sequence;', { transaction });

        await context.removeIndex('decks', 'decks__owner_id__index', { transaction });
        await context.dropTable('decks', { transaction });
    });
};

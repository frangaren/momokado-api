import { QueryInterface, literal } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.sequelize.query('CREATE SEQUENCE learning_states__sequence;', { transaction });

        await context.createTable(
            'kanji_learning_states',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: false,
                    defaultValue: literal("nextval('learning_states__sequence')"),
                    allowNull: false,
                },
                student_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'accounts',
                        key: 'id',
                    },
                },
                concept_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'kanjis',
                        key: 'id',
                    },
                },
                due: {
                    type: DataType.DATE,
                    allowNull: false,
                },
                stability: {
                    type: DataType.FLOAT,
                    allowNull: false,
                },
                difficulty: {
                    type: DataType.FLOAT,
                    allowNull: false,
                },
                elapsed_days: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                scheduled_days: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                repetitions: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                lapses: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                state: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                last_review: {
                    type: DataType.DATE,
                    allowNull: true,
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
        await context.addIndex('kanji_learning_states', ['due'], {
            name: 'kanji_learning_states__due__concept_id__index',
            transaction,
        });
        await context.addIndex('kanji_learning_states', ['student_id', 'concept_id'], {
            name: 'kanji_learning_states__student_id__concept_id__index',
            transaction,
        });
        await context.addConstraint('kanji_learning_states', {
            name: 'kanji_learning_states__student_id__concept_id__unique_constraint',
            type: 'unique',
            fields: ['student_id', 'concept_id'],
            transaction,
        });

        await context.createTable(
            'word_learning_states',
            {
                id: {
                    type: DataType.INTEGER,
                    primaryKey: true,
                    autoIncrement: false,
                    defaultValue: literal("nextval('learning_states__sequence')"),
                    allowNull: false,
                },
                student_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'accounts',
                        key: 'id',
                    },
                },
                concept_id: {
                    type: DataType.INTEGER,
                    allowNull: false,
                    references: {
                        model: 'words',
                        key: 'id',
                    },
                },
                due: {
                    type: DataType.DATE,
                    allowNull: false,
                },
                stability: {
                    type: DataType.FLOAT,
                    allowNull: false,
                },
                difficulty: {
                    type: DataType.FLOAT,
                    allowNull: false,
                },
                elapsed_days: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                scheduled_days: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                repetitions: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                lapses: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                state: {
                    type: DataType.INTEGER,
                    allowNull: false,
                },
                last_review: {
                    type: DataType.DATE,
                    allowNull: true,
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
        await context.addIndex('word_learning_states', ['due'], {
            name: 'word_learning_states__due__concept_id__index',
            transaction,
        });
        await context.addIndex('word_learning_states', ['student_id', 'concept_id'], {
            name: 'word_learning_states__student_id__concept_id__index',
            transaction,
        });
        await context.addConstraint('word_learning_states', {
            name: 'word_learning_states__student_id__concept_id__unique_constraint',
            type: 'unique',
            fields: ['student_id', 'concept_id'],
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeConstraint(
            'word_learning_states',
            'word_learning_states__student_id__concept_id__unique_constraint',
            {
                transaction,
            },
        );
        await context.removeIndex('word_learning_states', 'word_learning_states__student_id__concept_id__index', {
            transaction,
        });
        await context.removeIndex('word_learning_states', 'word_learning_states__due__concept_id__index', {
            transaction,
        });
        await context.dropTable('word_learning_states', { transaction });

        await context.removeConstraint(
            'kanji_learning_states',
            'kanji_learning_states__student_id__concept_id__unique_constraint',
            {
                transaction,
            },
        );
        await context.removeIndex('kanji_learning_states', 'kanji_learning_states__student_id__concept_id__index', {
            transaction,
        });
        await context.removeIndex('kanji_learning_states', 'kanji_learning_states__due__concept_id__index', {
            transaction,
        });
        await context.dropTable('kanji_learning_states', { transaction });

        await context.sequelize.query('DROP SEQUENCE IF EXISTS learning_states__sequence;', { transaction });
    });
};

import { QueryInterface } from 'sequelize';
import { DataType } from 'sequelize-typescript';
import type { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.sequelize.query('CREATE EXTENSION IF NOT EXISTS vector;', { transaction });

        await context.addColumn(
            'kanjis',
            'glyph_embedding',
            {
                type: (DataType as any).VECTOR(64),
                allowNull: false,
            },
            { transaction },
        );
        await context.addIndex('kanjis', ['glyph_embedding'], {
            name: 'kanjis__glyph_embedding__index',
            using: 'hnsw',
            operator: 'vector_cosine_ops',
            transaction,
        });

        await context.addColumn(
            'kanjis',
            'meaning_embedding',
            {
                type: (DataType as any).VECTOR(256),
                allowNull: false,
            },
            { transaction },
        );
        await context.addIndex('kanjis', ['meaning_embedding'], {
            name: 'kanjis__meaning_embedding__index',
            using: 'hnsw',
            operator: 'vector_cosine_ops',
            transaction,
        });
    });
};

export const down: MigrationFn<QueryInterface> = ({ context }) => {
    return context.sequelize.transaction(async transaction => {
        await context.removeIndex('kanjis', 'kanjis__meaning_embedding__index', { transaction });
        await context.removeColumn('kanjis', 'meaning_embedding', { transaction });

        await context.removeIndex('kanjis', 'kanjis__glyph_embedding__index', { transaction });
        await context.removeColumn('kanjis', 'glyph_embedding', { transaction });

        await context.sequelize.query('DROP EXTENSION IF EXISTS vector;', { transaction });
    });
};

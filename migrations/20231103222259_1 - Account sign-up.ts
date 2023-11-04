import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
    if (!(await knex.schema.hasTable('accounts'))) {
        await knex.schema.createTable('accounts', table => {
            table
                .uuid('id', { useBinaryUuid: true })
                .unique()
                .notNullable()
                .primary();
            table.string('email', 320).unique().notNullable().index();
            table.string('password_hash', 72).notNullable();
        });
    }
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists('accounts');
}

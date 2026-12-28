const buildConfig = require('../../src/database/knexConfig');

describe('Knex config resolution', () => {
    it('uses local development defaults', () => {
        const config = buildConfig('development', {});

        expect(config.client).toBe('pg');
        expect(config.connection).toEqual({
            host: 'localhost',
            port: 5432,
            user: 'postgres',
            password: 'postgres',
            database: 'bethehero',
        });
    });

    it('uses the test database by default in the test environment', () => {
        const config = buildConfig('test', {});

        expect(config.connection.database).toBe('bethehero_test');
    });

    it('lets an explicit DB_NAME override the test database default', () => {
        const config = buildConfig('test', { DB_NAME: 'custom_test' });

        expect(config.connection.database).toBe('custom_test');
    });

    it('uses the same env-based config in production', () => {
        const config = buildConfig('production', {
            DB_HOST: 'db',
            DB_PORT: '5433',
            DB_USER: 'app',
            DB_PASSWORD: 'secret',
            DB_NAME: 'bethehero_prod',
        });

        expect(config.connection).toEqual({
            host: 'db',
            port: 5433,
            user: 'app',
            password: 'secret',
            database: 'bethehero_prod',
        });
    });
});

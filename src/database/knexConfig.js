const path = require('path');

// Builds the Knex configuration from environment variables.
// Defaults are for local development / docker compose only; in particular
// DB_PASSWORD defaults to "postgres" and must be changed anywhere else.
// When NODE_ENV=test and DB_NAME is not explicitly set, the test database
// (bethehero_test) is used so tests never touch the development database.
function buildConfig(env = process.env.NODE_ENV || 'development', overrides = process.env) {
    const defaultDatabase = env === 'test' ? 'bethehero_test' : 'bethehero';

    return {
        client: 'pg',
        connection: {
            host: overrides.DB_HOST || 'localhost',
            port: Number(overrides.DB_PORT) || 5432,
            user: overrides.DB_USER || 'postgres',
            password: overrides.DB_PASSWORD || 'postgres',
            database: overrides.DB_NAME || defaultDatabase,
        },
        pool: {
            min: 2,
            max: 10,
        },
        migrations: {
            directory: path.join(__dirname, 'migrations'),
        },
    };
}

module.exports = buildConfig;

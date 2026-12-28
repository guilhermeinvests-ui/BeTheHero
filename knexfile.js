const buildConfig = require('./src/database/knexConfig');

// All environments share the same env-based configuration (see
// src/database/knexConfig.js and .env.example). The only difference is the
// default database name: "bethehero_test" for test, "bethehero" otherwise,
// unless DB_NAME is explicitly set.
module.exports = {
    development: buildConfig('development'),
    test: buildConfig('test'),
    production: buildConfig('production'),
};

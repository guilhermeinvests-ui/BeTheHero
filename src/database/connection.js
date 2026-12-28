const knex = require('knex');
const buildConfig = require('./knexConfig');

const config = buildConfig(process.env.NODE_ENV || 'development');

const connection = knex(config);

module.exports = connection;

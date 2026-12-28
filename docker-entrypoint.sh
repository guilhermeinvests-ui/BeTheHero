#!/bin/sh
set -e

# knex is a runtime dependency, so its CLI is present in the production image.
./node_modules/.bin/knex migrate:latest

exec node src/server.js

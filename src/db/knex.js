import 'dotenv/config';
import knexConfig from '../../../knexfile.js';
import knex from 'knex';

// Export a singleton Knex instance for the entire app
const config = knexConfig.default || knexConfig;
const db = knex(config);
export default db;

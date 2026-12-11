require('dotenv').config({ quiet: true })
const { Pool } = require('pg')

const config = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'michimarket'
}

const pool = new Pool(config)

module.exports = { config, pool }

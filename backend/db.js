require('dotenv').config({ quiet: true })
const { Pool } = require('pg')

// En la nube se usa DATABASE_URL. Los tests la ignoran para no tocar datos reales.
const url = process.env.NODE_ENV !== 'test' && process.env.DATABASE_URL

const config = url ? { connectionString: url } : {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'michimarket'
}

const pool = new Pool(config)

module.exports = { config, pool }

// Crea (si falta) la base de pruebas y la deja con los datos de script.sql
const fs = require('node:fs')
const path = require('node:path')
const { Client } = require('pg')

const TEST_DB = 'michimarket_test'

const run = async (database, work) => {
  const { config } = require('../db')
  const client = new Client({ ...config, database })
  await client.connect()
  try {
    await work(client)
  } finally {
    await client.end()
  }
}

module.exports = async () => {
  process.env.NODE_ENV = 'test'
  await run('postgres', async (client) => {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [TEST_DB])
    if (!rowCount) await client.query(`CREATE DATABASE ${TEST_DB}`)
  })
  const script = fs.readFileSync(path.join(__dirname, '..', 'script.sql'), 'utf8')
  await run(TEST_DB, (client) => client.query(script))
}

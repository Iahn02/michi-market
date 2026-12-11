// Prepara una base recién creada con script.sql. Si ya tiene tablas, no toca nada.
const fs = require('node:fs')
const path = require('node:path')
const { pool } = require('./db')

const init = async () => {
  const { rows: [{ ready }] } = await pool.query("SELECT to_regclass('public.users') IS NOT NULL AS ready")
  if (ready) return console.log('La base ya tiene tablas: no se modifica.')

  // Las sentencias de una sola consulta se ejecutan en una transacción
  await pool.query(fs.readFileSync(path.join(__dirname, 'script.sql'), 'utf8'))
  console.log('Base creada con las tablas y los datos de ejemplo.')
}

init()
  .catch((error) => {
    console.error('No se pudo preparar la base:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())

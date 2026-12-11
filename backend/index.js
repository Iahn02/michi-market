const app = require('./app')
const { pool } = require('./db')

const PORT = Number(process.env.PORT) || 3000

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET. Copia .env.example como .env y define una llave.')
  process.exit(1)
}

pool.query('SELECT 1')
  .then(() => app.listen(PORT, () => console.log(`API de Michi Market en http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('No se pudo conectar con PostgreSQL:', error.message)
    process.exit(1)
  })

// Rutas de la API REST, según el contrato del Hito 1
require('dotenv').config({ quiet: true })
const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('./consultas')
const { ErrorHttp } = require('./errores')
const mw = require('./middlewares')

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.use(mw.reportarConsulta)

// ---- Rutas públicas

app.post('/users', mw.validarUsuario, async (req, res) => {
  const password = await bcrypt.hash(req.newUser.password, 10)
  const user = await db.crearUsuario({ ...req.newUser, password })
  res.status(201).json(user)
})

app.post('/login', mw.validarCredenciales, async (req, res) => {
  const { email, password } = req.credentials
  const found = await db.buscarUsuarioPorEmail(email)
  if (!found || !await bcrypt.compare(password, found.password)) {
    throw new ErrorHttp(401, 'Correo o contraseña incorrectos')
  }
  const { password: _hash, ...user } = found
  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '2h' })
  res.json({ token, user })
})

// ---- Rutas privadas: todas pasan por verificarToken

const privadas = express.Router()
privadas.param('id', mw.validarId)

privadas.get('/me', async (req, res) => {
  res.json(await db.obtenerPerfil(req.user.id))
})

privadas.get('/categories', async (req, res) => {
  res.json(await db.obtenerCategorias())
})

privadas.get('/posts', mw.validarFiltros, async (req, res) => {
  res.json(await db.listarPublicaciones(req.user.id, req.filters))
})

privadas.get('/posts/:id', async (req, res) => {
  res.json(await db.obtenerPublicacion(req.user.id, Number(req.params.id)))
})

privadas.post('/posts', mw.validarPublicacion, async (req, res) => {
  res.status(201).json(await db.crearPublicacion(req.user.id, req.post))
})

privadas.put('/posts/:id', mw.validarPublicacion, async (req, res) => {
  res.json(await db.editarPublicacion(req.user.id, Number(req.params.id), req.post))
})

privadas.delete('/posts/:id', async (req, res) => {
  await db.eliminarPublicacion(req.user.id, Number(req.params.id))
  res.status(204).end()
})

privadas.get('/me/posts', async (req, res) => {
  res.json({ results: await db.misPublicaciones(req.user.id) })
})

privadas.get('/me/favorites', async (req, res) => {
  res.json({ results: await db.misFavoritos(req.user.id) })
})

privadas.post('/me/favorites', mw.validarFavorito, async (req, res) => {
  res.status(201).json(await db.agregarFavorito(req.user.id, req.body.post_id))
})

privadas.delete('/me/favorites/:id', async (req, res) => {
  await db.quitarFavorito(req.user.id, Number(req.params.id))
  res.status(204).end()
})

// El token se exige solo en estas rutas, así una ruta inexistente responde 404
app.use(['/me', '/categories', '/posts'], mw.verificarToken)
app.use(privadas)

app.use(mw.rutaNoEncontrada)
app.use(mw.manejarErrores)

module.exports = app

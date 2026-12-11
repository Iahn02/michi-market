// Validan el token y los datos de entrada antes de llegar a cada ruta
const jwt = require('jsonwebtoken')
const { ErrorHttp } = require('./errores')

const MAX_INT = 2147483647
const INVALID = 'Faltan campos obligatorios o son inválidos'
const INVALID_QUERY = 'Parámetros de búsqueda inválidos'

// Texto recortado, no vacío y dentro del largo de la columna
const text = (value, max = 5000) => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed && trimmed.length <= max ? trimmed : undefined
}

const isPositiveInt = (value) => Number.isInteger(value) && value > 0 && value <= MAX_INT

const reportarConsulta = (req, res, next) => {
  if (process.env.NODE_ENV !== 'test') console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`)
  next()
}

const verificarToken = (req, res, next) => {
  const [type, token] = (req.get('Authorization') ?? '').split(' ')
  if (type !== 'Bearer' || !token) return next(new ErrorHttp(401, 'Token ausente o inválido'))
  try {
    const { id, email } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = { id, email }
    next()
  } catch {
    next(new ErrorHttp(401, 'Token ausente o inválido'))
  }
}

const validarCredenciales = (req, res, next) => {
  const { email, password } = req.body ?? {}
  if (!text(email, 120) || typeof password !== 'string' || !password) {
    return next(new ErrorHttp(400, 'Debes enviar email y password'))
  }
  req.credentials = { email: email.trim().toLowerCase(), password }
  next()
}

const validarUsuario = (req, res, next) => {
  const body = req.body ?? {}
  const name = text(body.name, 80)
  const email = text(body.email, 120)?.toLowerCase()
  const { password } = body
  const optional = (value, max) => value === undefined || value === null || value === '' ? null : text(value, max)
  const phone = optional(body.phone, 20)
  const pictureUrl = optional(body.picture_url, 2000)

  const validPassword = typeof password === 'string' && password.length >= 6 && password.length <= 72
  if (!name || !email || !/^[^\s@]+@[^\s@]+$/.test(email) || !validPassword || phone === undefined || pictureUrl === undefined) {
    return next(new ErrorHttp(400, INVALID))
  }
  req.newUser = { name, email, password, phone, picture_url: pictureUrl }
  next()
}

const validarPublicacion = (req, res, next) => {
  const body = req.body ?? {}
  const post = {
    category_id: body.category_id,
    title: text(body.title, 100),
    description: text(body.description),
    price: body.price,
    condition: body.condition,
    comuna: text(body.comuna, 60),
    image_url: text(body.image_url, 2000)
  }
  const valid = isPositiveInt(post.category_id) && post.title && post.description && isPositiveInt(post.price) &&
    ['nuevo', 'usado'].includes(post.condition) && post.comuna && post.image_url
  if (!valid) return next(new ErrorHttp(400, INVALID))
  req.post = post
  next()
}

const validarFavorito = (req, res, next) => {
  if (!isPositiveInt(req.body?.post_id)) return next(new ErrorHttp(400, 'Debes enviar post_id'))
  next()
}

const validarFiltros = (req, res, next) => {
  const { search = '', category_id: categoryId = '', condition = '', order = 'newest' } = req.query
  // Entero opcional dentro de un rango; null indica un valor inválido
  const number = (value, fallback, min = 0) => {
    if (value === undefined || value === '') return fallback
    const parsed = Number(value)
    return Number.isInteger(parsed) && parsed >= min && parsed <= MAX_INT ? parsed : null
  }
  const categoryIds = typeof categoryId === 'string' && categoryId ? categoryId.split(',').map(Number) : []
  const filters = {
    search,
    categoryIds,
    condition,
    order,
    minPrice: number(req.query.min_price),
    maxPrice: number(req.query.max_price),
    page: number(req.query.page, 1, 1),
    limit: number(req.query.limit, 6, 1)
  }
  const valid = typeof search === 'string' && typeof categoryId === 'string' && categoryIds.every(isPositiveInt) &&
    ['', 'nuevo', 'usado'].includes(condition) && ['newest', 'price_asc', 'price_desc'].includes(order) &&
    ![filters.minPrice, filters.maxPrice, filters.page, filters.limit].includes(null)
  if (!valid) return next(new ErrorHttp(400, INVALID_QUERY))
  filters.limit = Math.min(filters.limit, 50)
  req.filters = filters
  next()
}

// Para router.param: un id que no sea un entero válido no existe
const validarId = (req, res, next, value) => {
  if (!/^\d+$/.test(value) || !isPositiveInt(Number(value))) return next(new ErrorHttp(404, 'Publicación no encontrada'))
  next()
}

const rutaNoEncontrada = (req, res, next) => next(new ErrorHttp(404, 'Ruta no encontrada'))

// Códigos de error de PostgreSQL que son culpa de los datos enviados
const PG_ERRORS = {
  23505: [409, 'El registro ya existe'],
  23503: [400, INVALID]
}

const manejarErrores = (error, req, res, next) => {
  if (error instanceof ErrorHttp) return res.status(error.status).json({ error: error.message })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo no es un JSON válido' })
  if (PG_ERRORS[error.code]) {
    const [status, message] = PG_ERRORS[error.code]
    return res.status(status).json({ error: error.constraint === 'users_email_key' ? 'El correo ya está registrado' : message })
  }
  console.error(error)
  res.status(500).json({ error: 'Error interno del servidor' })
}

module.exports = {
  reportarConsulta,
  verificarToken,
  validarCredenciales,
  validarUsuario,
  validarPublicacion,
  validarFavorito,
  validarFiltros,
  validarId,
  rutaNoEncontrada,
  manejarErrores
}

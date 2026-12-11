// Todo el SQL de la aplicación. Los valores siempre viajan como parámetros ($1, $2...).
const { pool } = require('./db')
const { ErrorHttp } = require('./errores')

const query = async (text, values) => (await pool.query(text, values)).rows

const USER_COLUMNS = 'id, name, email, phone, picture_url, created_at'

// Tarjeta de una publicación. $1 es siempre el id de quien consulta (para is_favorite).
const CARD_COLUMNS = `
  p.id, p.title, p.price, p.condition, p.comuna, p.image_url,
  json_build_object('id', c.id, 'name', c.name) AS category,
  EXISTS (SELECT 1 FROM favorites f WHERE f.post_id = p.id AND f.user_id = $1) AS is_favorite`

const FROM_POSTS = 'FROM posts p JOIN categories c ON c.id = p.category_id'

// Lista fija: el orden nunca se arma con texto del cliente
const ORDERS = {
  newest: 'p.created_at DESC, p.id DESC',
  price_asc: 'p.price ASC, p.id ASC',
  price_desc: 'p.price DESC, p.id DESC'
}

// ---- Usuarios

const crearUsuario = async ({ name, email, password, phone, picture_url: pictureUrl }) => {
  const [user] = await query(
    `INSERT INTO users (name, email, password, phone, picture_url)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${USER_COLUMNS}`,
    [name, email, password, phone, pictureUrl])
  return user
}

const buscarUsuarioPorEmail = async (email) => {
  const [user] = await query(`SELECT ${USER_COLUMNS}, password FROM users WHERE email = $1`, [email])
  return user
}

const obtenerPerfil = async (userId) => {
  const [user] = await query(
    `SELECT ${USER_COLUMNS},
       (SELECT count(*)::int FROM posts WHERE user_id = users.id) AS posts_count,
       (SELECT count(*)::int FROM favorites WHERE user_id = users.id) AS favorites_count
     FROM users WHERE id = $1`,
    [userId])
  if (!user) throw new ErrorHttp(404, 'Usuario no encontrado')
  return user
}

// ---- Categorías

const obtenerCategorias = () => query('SELECT id, name FROM categories ORDER BY id')

// ---- Publicaciones

const listarPublicaciones = async (userId, { search, categoryIds, condition, minPrice, maxPrice, order, page, limit }) => {
  const filters = []
  const values = []
  // `offset` reserva los primeros parámetros para quien use el WHERE
  const where = (offset) => filters.length
    ? 'WHERE ' + filters.map((filter, index) => filter(`$${index + 1 + offset}`)).join(' AND ')
    : ''
  const add = (value, filter) => {
    values.push(value)
    filters.push(filter)
  }

  if (search) add(`%${search.replace(/[\\%_]/g, '\\$&')}%`, (n) => `p.title ILIKE ${n}`)
  if (categoryIds.length) add(categoryIds, (n) => `p.category_id = ANY(${n}::int[])`)
  if (condition) add(condition, (n) => `p.condition = ${n}`)
  if (minPrice !== undefined) add(minPrice, (n) => `p.price >= ${n}`)
  if (maxPrice !== undefined) add(maxPrice, (n) => `p.price <= ${n}`)

  const [{ total }] = await query(`SELECT count(*)::int AS total FROM posts p ${where(0)}`, values)
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const currentPage = Math.min(page, totalPages)

  const base = values.length + 1
  const results = await query(
    `SELECT ${CARD_COLUMNS} ${FROM_POSTS} ${where(1)}
     ORDER BY ${ORDERS[order]} LIMIT $${base + 1} OFFSET $${base + 2}`,
    [userId, ...values, limit, (currentPage - 1) * limit])

  return { results, page: currentPage, total_pages: totalPages, total }
}

const obtenerPublicacion = async (userId, postId) => {
  const [post] = await query(
    `SELECT ${CARD_COLUMNS}, p.description, p.created_at,
       json_build_object('id', u.id, 'name', u.name, 'email', u.email,
                         'phone', u.phone, 'picture_url', u.picture_url) AS seller
     ${FROM_POSTS} JOIN users u ON u.id = p.user_id
     WHERE p.id = $2`,
    [userId, postId])
  if (!post) throw new ErrorHttp(404, 'Publicación no encontrada')
  return post
}

const postValues = (post) =>
  [post.category_id, post.title, post.description, post.price, post.condition, post.comuna, post.image_url]

const crearPublicacion = async (userId, post) => {
  const [{ id }] = await query(
    `INSERT INTO posts (user_id, category_id, title, description, price, condition, comuna, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [userId, ...postValues(post)])
  return obtenerPublicacion(userId, id)
}

// Autorización: solo quien publicó puede modificar o eliminar
const exigirDueno = async (userId, postId, verb) => {
  const [post] = await query('SELECT user_id FROM posts WHERE id = $1', [postId])
  if (!post) throw new ErrorHttp(404, 'Publicación no encontrada')
  if (post.user_id !== userId) throw new ErrorHttp(403, `No puedes ${verb} una publicación de otra persona`)
}

const editarPublicacion = async (userId, postId, post) => {
  await exigirDueno(userId, postId, 'modificar')
  await query(
    `UPDATE posts SET category_id = $2, title = $3, description = $4, price = $5,
       condition = $6, comuna = $7, image_url = $8
     WHERE id = $1`,
    [postId, ...postValues(post)])
  return obtenerPublicacion(userId, postId)
}

const eliminarPublicacion = async (userId, postId) => {
  await exigirDueno(userId, postId, 'eliminar')
  await query('DELETE FROM posts WHERE id = $1', [postId])
}

const misPublicaciones = (userId) => query(
  `SELECT ${CARD_COLUMNS} ${FROM_POSTS} WHERE p.user_id = $1 ORDER BY ${ORDERS.newest}`,
  [userId])

// ---- Favoritos

const misFavoritos = (userId) => query(
  `SELECT ${CARD_COLUMNS} ${FROM_POSTS}
   JOIN favorites mine ON mine.post_id = p.id AND mine.user_id = $1
   ORDER BY mine.id`,
  [userId])

const agregarFavorito = async (userId, postId) => {
  const [post] = await query('SELECT id FROM posts WHERE id = $1', [postId])
  if (!post) throw new ErrorHttp(404, 'Publicación no encontrada')
  const [favorite] = await query(
    `INSERT INTO favorites (user_id, post_id) VALUES ($1, $2)
     ON CONFLICT (user_id, post_id) DO NOTHING RETURNING id, user_id, post_id`,
    [userId, postId])
  if (!favorite) throw new ErrorHttp(409, 'La publicación ya está en tus favoritos')
  return favorite
}

const quitarFavorito = async (userId, postId) => {
  const [favorite] = await query(
    'DELETE FROM favorites WHERE user_id = $1 AND post_id = $2 RETURNING id',
    [userId, postId])
  if (!favorite) throw new ErrorHttp(404, 'La publicación no está en tus favoritos')
}

module.exports = {
  crearUsuario,
  buscarUsuarioPorEmail,
  obtenerPerfil,
  obtenerCategorias,
  listarPublicaciones,
  obtenerPublicacion,
  crearPublicacion,
  editarPublicacion,
  eliminarPublicacion,
  misPublicaciones,
  misFavoritos,
  agregarFavorito,
  quitarFavorito
}

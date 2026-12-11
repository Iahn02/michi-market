// API simulada: un adaptador de axios que responde igual que el contrato del Hito 1
// (hito-1-diseno-y-prototipo/5-api/contrato-api.md) y guarda los datos en localStorage.
import { AxiosError } from 'axios'
import { categories, createSeed } from './mockData'

const DB_KEY = 'michi_mock_db'
const DELAY = 250

class ApiError extends Error {
  constructor (status, message) {
    super(message)
    this.status = status
  }
}

const readDb = () => JSON.parse(localStorage.getItem(DB_KEY)) ?? createSeed()
const writeDb = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db))
const nextId = (rows) => Math.max(0, ...rows.map((row) => row.id)) + 1

const publicUser = ({ id, name, email, phone, picture_url: pictureUrl, created_at: createdAt }) =>
  ({ id, name, email, phone, picture_url: pictureUrl, created_at: createdAt })

const toCard = (db, post, userId) => ({
  id: post.id,
  title: post.title,
  price: post.price,
  condition: post.condition,
  comuna: post.comuna,
  image_url: post.image_url,
  category: categories.find((category) => category.id === post.category_id),
  is_favorite: db.favorites.some((fav) => fav.user_id === userId && fav.post_id === post.id)
})

const toPost = (db, post, userId) => {
  const { id, name, email, phone, picture_url: pictureUrl } = db.users.find((user) => user.id === post.user_id)
  return {
    ...toCard(db, post, userId),
    description: post.description,
    created_at: post.created_at,
    seller: { id, name, email, phone, picture_url: pictureUrl }
  }
}

const parsePostInput = (body) => {
  const input = {
    category_id: Number(body.category_id),
    title: body.title?.trim(),
    description: body.description?.trim(),
    price: Number(body.price),
    condition: body.condition,
    comuna: body.comuna?.trim(),
    image_url: body.image_url?.trim()
  }
  const valid = categories.some((category) => category.id === input.category_id) &&
    input.title && input.title.length <= 100 && input.description &&
    Number.isInteger(input.price) && input.price > 0 &&
    ['nuevo', 'usado'].includes(input.condition) &&
    input.comuna && input.comuna.length <= 60 && input.image_url
  if (!valid) throw new ApiError(400, 'Faltan campos obligatorios o son inválidos')
  return input
}

const listPosts = (db, userId, params = {}) => {
  const search = (params.search ?? '').toLowerCase()
  const ids = params.category_id ? String(params.category_id).split(',').map(Number) : []
  const min = Number(params.min_price || 0)
  const max = Number(params.max_price || Infinity)
  const sorters = {
    newest: (a, b) => b.created_at.localeCompare(a.created_at),
    price_asc: (a, b) => a.price - b.price,
    price_desc: (a, b) => b.price - a.price
  }
  const found = db.posts
    .filter((post) => post.title.toLowerCase().includes(search))
    .filter((post) => ids.length === 0 || ids.includes(post.category_id))
    .filter((post) => !params.condition || post.condition === params.condition)
    .filter((post) => post.price >= min && post.price <= max)
    .sort(sorters[params.order] ?? sorters.newest)
  const limit = Math.min(Number(params.limit || 6), 50)
  const totalPages = Math.max(1, Math.ceil(found.length / limit))
  const page = Math.min(Number(params.page || 1), totalPages)
  return {
    results: found.slice((page - 1) * limit, page * limit).map((post) => toCard(db, post, userId)),
    page,
    total_pages: totalPages,
    total: found.length
  }
}

const findPost = (db, id) => {
  const post = db.posts.find((row) => row.id === Number(id))
  if (!post) throw new ApiError(404, 'Publicación no encontrada')
  return post
}

const findOwnPost = (db, id, userId, verb) => {
  const post = findPost(db, id)
  if (post.user_id !== userId) throw new ApiError(403, `No puedes ${verb} una publicación de otra persona`)
  return post
}

// Devuelve [status, data]
const route = (db, method, path, body, params, token) => {
  if (method === 'post' && path === '/users') {
    const { name, email, password, phone, picture_url: pictureUrl } = body
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      throw new ApiError(400, 'Faltan campos obligatorios o son inválidos')
    }
    if (db.users.some((user) => user.email === email.toLowerCase())) {
      throw new ApiError(409, 'El correo ya está registrado')
    }
    const user = {
      id: nextId(db.users),
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      phone: phone || null,
      picture_url: pictureUrl || null,
      created_at: new Date().toISOString()
    }
    db.users.push(user)
    return [201, publicUser(user)]
  }

  if (method === 'post' && path === '/login') {
    if (!body.email || !body.password) throw new ApiError(400, 'Debes enviar email y password')
    const user = db.users.find((row) => row.email === body.email.toLowerCase() && row.password === body.password)
    if (!user) throw new ApiError(401, 'Correo o contraseña incorrectos')
    return [200, { token: `mock-token-${user.id}`, user: publicUser(user) }]
  }

  // De aquí en adelante todas las rutas exigen token
  const me = db.users.find((user) => `mock-token-${user.id}` === token)
  if (!me) throw new ApiError(401, 'Token ausente o inválido')
  const myPosts = () => db.posts.filter((post) => post.user_id === me.id)
  const myFavorites = () => db.favorites.filter((fav) => fav.user_id === me.id)
  const [, id] = path.match(/\/(\d+)$/) ?? []
  const key = `${method} ${path.replace(/\/\d+$/, '/:id')}`

  switch (key) {
    case 'get /me':
      return [200, { ...publicUser(me), posts_count: myPosts().length, favorites_count: myFavorites().length }]
    case 'get /categories':
      return [200, categories]
    case 'get /posts':
      return [200, listPosts(db, me.id, params)]
    case 'get /posts/:id':
      return [200, toPost(db, findPost(db, id), me.id)]
    case 'post /posts': {
      const post = { id: nextId(db.posts), user_id: me.id, ...parsePostInput(body), created_at: new Date().toISOString() }
      db.posts.push(post)
      return [201, toPost(db, post, me.id)]
    }
    case 'put /posts/:id': {
      const post = findOwnPost(db, id, me.id, 'modificar')
      Object.assign(post, parsePostInput(body))
      return [200, toPost(db, post, me.id)]
    }
    case 'delete /posts/:id': {
      const post = findOwnPost(db, id, me.id, 'eliminar')
      db.posts = db.posts.filter((row) => row !== post)
      db.favorites = db.favorites.filter((fav) => fav.post_id !== post.id)
      return [204, '']
    }
    case 'get /me/posts':
      return [200, { results: myPosts().sort((a, b) => b.created_at.localeCompare(a.created_at)).map((post) => toCard(db, post, me.id)) }]
    case 'get /me/favorites':
      return [200, { results: myFavorites().map((fav) => toCard(db, findPost(db, fav.post_id), me.id)) }]
    case 'post /me/favorites': {
      if (!body.post_id) throw new ApiError(400, 'Debes enviar post_id')
      const post = findPost(db, body.post_id)
      if (myFavorites().some((fav) => fav.post_id === post.id)) {
        throw new ApiError(409, 'La publicación ya está en tus favoritos')
      }
      const favorite = { id: nextId(db.favorites), user_id: me.id, post_id: post.id }
      db.favorites.push(favorite)
      return [201, favorite]
    }
    case 'delete /me/favorites/:id': {
      const favorite = myFavorites().find((fav) => fav.post_id === Number(id))
      if (!favorite) throw new ApiError(404, 'La publicación no está en tus favoritos')
      db.favorites = db.favorites.filter((row) => row !== favorite)
      return [204, '']
    }
    default:
      throw new ApiError(404, 'Ruta no encontrada')
  }
}

export default async function mockAdapter (config) {
  await new Promise((resolve) => setTimeout(resolve, DELAY))
  const db = readDb()
  const body = config.data ? JSON.parse(config.data) : {}
  const token = String(config.headers.Authorization ?? '').replace('Bearer ', '')
  const response = { config, headers: {}, request: null }

  try {
    const [status, data] = route(db, config.method, config.url, body, config.params, token)
    writeDb(db)
    return { ...response, status, data }
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    throw new AxiosError(error.message, 'ERR_BAD_REQUEST', config, null,
      { ...response, status: error.status, data: { error: error.message } })
  }
}

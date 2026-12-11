const jwt = require('jsonwebtoken')
const request = require('supertest')
const app = require('../app')
const { pool } = require('../db')

const camila = { email: 'camila@michimarket.cl', password: 'michi123' }
// En script.sql la publicación 1 es de Camila y la 2 es de Diego
const OWN_POST = 1
const OTHER_POST = 2

const newPost = {
  category_id: 2, title: 'Túnel plegable', description: 'Túnel de prueba', price: 7990,
  condition: 'nuevo', comuna: 'Ñuñoa', image_url: '/images/juguetes.svg'
}

let token
const auth = () => ({ Authorization: `Bearer ${token}` })

beforeAll(async () => {
  const response = await request(app).post('/login').send(camila)
  token = response.body.token
})

afterAll(() => pool.end())

describe('POST /users', () => {
  const user = { name: 'Ana', email: 'Ana@michimarket.cl', password: 'secreta1' }

  it('201: crea el usuario sin devolver la contraseña', async () => {
    const response = await request(app).post('/users').send(user)
    expect(response.status).toBe(201)
    expect(response.body).toMatchObject({ name: 'Ana', email: 'ana@michimarket.cl' })
    expect(response.body).not.toHaveProperty('password')
  })

  it('409: rechaza un correo ya registrado', async () => {
    const response = await request(app).post('/users').send(user)
    expect(response.status).toBe(409)
  })

  it('400: rechaza datos incompletos', async () => {
    const response = await request(app).post('/users').send({ email: 'x@y.cl' })
    expect(response.status).toBe(400)
  })
})

describe('POST /login', () => {
  it('200: devuelve token y usuario', async () => {
    const response = await request(app).post('/login').send(camila)
    expect(response.status).toBe(200)
    expect(response.body.token).toEqual(expect.any(String))
    expect(response.body.user).toMatchObject({ name: 'Camila Rojas', created_at: expect.any(String) })
    expect(response.body.user).not.toHaveProperty('password')
  })

  it('401: contraseña incorrecta', async () => {
    const response = await request(app).post('/login').send({ ...camila, password: 'otra' })
    expect(response.status).toBe(401)
  })

  it('400: falta la contraseña', async () => {
    const response = await request(app).post('/login').send({ email: camila.email })
    expect(response.status).toBe(400)
  })
})

describe('Token en las rutas privadas', () => {
  it.each(['/me', '/categories', '/posts', '/posts/1', '/me/posts', '/me/favorites'])('401 sin token: GET %s', async (url) => {
    const response = await request(app).get(url)
    expect(response.status).toBe(401)
  })

  it('401: token firmado con otra llave', async () => {
    const fake = jwt.sign({ id: 1 }, 'otra-llave')
    const response = await request(app).get('/me').set('Authorization', `Bearer ${fake}`)
    expect(response.status).toBe(401)
  })

  it('401: token vencido', async () => {
    const expired = jwt.sign({ id: 1, exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET)
    const response = await request(app).get('/me').set('Authorization', `Bearer ${expired}`)
    expect(response.status).toBe(401)
  })

  it('200: GET /me con los contadores como números', async () => {
    const response = await request(app).get('/me').set(auth())
    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ posts_count: 4, favorites_count: 2 })
  })
})

describe('GET /posts', () => {
  it('200: pagina de a 6 por defecto', async () => {
    const response = await request(app).get('/posts').set(auth())
    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ page: 1, total_pages: 2, total: 10 })
    expect(response.body.results).toHaveLength(6)
    expect(response.body.results[0]).toMatchObject({ category: { id: 3, name: 'Rascadores' }, is_favorite: false })
  })

  it('200: combina filtros y orden', async () => {
    const response = await request(app).get('/posts?category_id=2,4&max_price=6000&order=price_desc').set(auth())
    expect(response.body.results.map((post) => post.price)).toEqual([6000, 4000, 3500])
  })

  it('200: los comodines de la búsqueda se tratan como texto', async () => {
    const response = await request(app).get('/posts?search=%25').set(auth())
    expect(response.body.total).toBe(0)
  })

  it('400: parámetros inválidos', async () => {
    const response = await request(app).get('/posts?order=id;DROP').set(auth())
    expect(response.status).toBe(400)
  })
})

describe('Publicaciones', () => {
  it('404: la publicación no existe o el id no es un número', async () => {
    for (const id of ['999', 'abc', '99999999999']) {
      const response = await request(app).get(`/posts/${id}`).set(auth())
      expect(response.status).toBe(404)
    }
  })

  it('201, 200 y 204: crea, edita y elimina una publicación propia', async () => {
    const created = await request(app).post('/posts').set(auth()).send(newPost)
    expect(created.status).toBe(201)
    expect(created.body.seller.email).toBe(camila.email)

    const edited = await request(app).put(`/posts/${created.body.id}`).set(auth()).send({ ...newPost, price: 6500 })
    expect(edited.status).toBe(200)
    expect(edited.body.price).toBe(6500)

    const removed = await request(app).delete(`/posts/${created.body.id}`).set(auth())
    expect(removed.status).toBe(204)
  })

  it('400: precio o categoría inválidos', async () => {
    for (const body of [{ ...newPost, price: 0 }, { ...newPost, category_id: 99 }]) {
      const response = await request(app).post('/posts').set(auth()).send(body)
      expect(response.status).toBe(400)
    }
  })

  it('403: no deja editar ni eliminar publicaciones ajenas', async () => {
    const edit = await request(app).put(`/posts/${OTHER_POST}`).set(auth()).send(newPost)
    const remove = await request(app).delete(`/posts/${OTHER_POST}`).set(auth())
    expect([edit.status, remove.status]).toEqual([403, 403])
  })
})

describe('Favoritos', () => {
  it('201, 409 y 204: agrega, no duplica y quita', async () => {
    const add = () => request(app).post('/me/favorites').set(auth()).send({ post_id: OWN_POST })
    expect((await add()).status).toBe(201)
    expect((await add()).status).toBe(409)
    const remove = await request(app).delete(`/me/favorites/${OWN_POST}`).set(auth())
    expect(remove.status).toBe(204)
  })

  it('404: publicación inexistente', async () => {
    const response = await request(app).post('/me/favorites').set(auth()).send({ post_id: 999 })
    expect(response.status).toBe(404)
  })
})

describe('Generales', () => {
  it('404: ruta inexistente', async () => {
    const response = await request(app).get('/no-existe')
    expect(response.status).toBe(404)
  })

  it('400: JSON mal formado', async () => {
    const response = await request(app).post('/login').set('Content-Type', 'application/json').send('{"email":')
    expect(response.status).toBe(400)
  })

  it('CORS permite el origen del frontend', async () => {
    const response = await request(app).options('/posts').set('Origin', 'http://localhost:5173').set('Access-Control-Request-Method', 'GET')
    expect(response.status).toBe(204)
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })
})

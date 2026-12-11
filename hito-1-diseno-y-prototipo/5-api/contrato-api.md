# Michi Market · Contrato de datos de la API REST

- URL base local: `http://localhost:3000`
- Formato: JSON (`Content-Type: application/json`).
- Las rutas con 🔒 exigen el header `Authorization: Bearer <token>`.
- Los errores responden `{ "error": String }`.
- Errores comunes: `401` token ausente, inválido o vencido (en rutas 🔒) y `500` error interno.

## Resumen

| Método | Ruta | 🔒 | Descripción | Vista que la usa |
|---|---|---|---|---|
| POST | `/users` | | Registrar usuario | Registro |
| POST | `/login` | | Iniciar sesión | Inicio de sesión |
| GET | `/me` | 🔒 | Datos del usuario logueado | Mi perfil |
| GET | `/categories` | 🔒 | Listar categorías | Galería, formulario |
| GET | `/posts` | 🔒 | Galería con filtros y paginación | Galería |
| GET | `/posts/:id` | 🔒 | Detalle de una publicación | Detalle, editar |
| POST | `/posts` | 🔒 | Crear publicación | Crear publicación |
| PUT | `/posts/:id` | 🔒 | Editar publicación propia | Editar publicación |
| DELETE | `/posts/:id` | 🔒 | Eliminar publicación propia | Mis publicaciones |
| GET | `/me/posts` | 🔒 | Mis publicaciones | Mis publicaciones |
| GET | `/me/favorites` | 🔒 | Mis favoritos | Mis favoritos |
| POST | `/me/favorites` | 🔒 | Agregar favorito | Galería, detalle |
| DELETE | `/me/favorites/:post_id` | 🔒 | Quitar favorito | Galería, detalle, favoritos |

La página principal (`/`) tiene contenido fijo y no consume la API.

## Objetos reutilizados

```js
User {
  id: Number,
  name: String,
  email: String,
  phone: String | null,
  picture_url: String | null,
  created_at: String        // fecha ISO 8601
}

Category { id: Number, name: String }

PostCard {                  // tarjeta de listados
  id: Number,
  title: String,
  price: Number,            // pesos chilenos, entero
  condition: "nuevo" | "usado",
  comuna: String,
  image_url: String,
  category: Category,
  is_favorite: Boolean
}

Post {                      // PostCard + detalle
  ...PostCard,
  description: String,
  created_at: String,
  seller: { id: Number, name: String, email: String, phone: String | null, picture_url: String | null }
}

PostInput {                 // body para crear y editar
  category_id: Number,
  title: String,            // máx. 100
  description: String,
  price: Number,            // entero mayor que 0
  condition: "nuevo" | "usado",
  comuna: String,           // máx. 60
  image_url: String
}
```

## Usuarios y sesión

### POST /users

```js
// request body
{
  name: String,
  email: String,
  password: String,         // mínimo 6 caracteres
  phone: String,            // opcional
  picture_url: String       // opcional
}

// response 201
User                        // nunca incluye password

// errores
400 { error: "Faltan campos obligatorios o son inválidos" }
409 { error: "El correo ya está registrado" }
```

### POST /login

```js
// request body
{ email: String, password: String }

// response 200
{ token: String, user: User }

// errores
400 { error: "Debes enviar email y password" }
401 { error: "Correo o contraseña incorrectos" }
```

### GET /me 🔒

```js
// request: sin body
// response 200
{ ...User, posts_count: Number, favorites_count: Number }

// errores
404 { error: "Usuario no encontrado" }
```

## Categorías

### GET /categories 🔒

```js
// request: sin body
// response 200
[ Category ]
```

## Publicaciones

### GET /posts 🔒

```js
// request query (todos opcionales)
?search=String              // busca en el título
&category_id=1,3            // uno o varios ids separados por coma
&condition=nuevo|usado
&min_price=Number
&max_price=Number
&order=newest|price_asc|price_desc   // por defecto: newest
&page=Number                // por defecto: 1
&limit=Number               // por defecto: 6, máximo 50

// response 200
{ results: [ PostCard ], page: Number, total_pages: Number, total: Number }

// errores
400 { error: "Parámetros de búsqueda inválidos" }
```

### GET /posts/:id 🔒

```js
// request params: id (Number)
// response 200
Post

// errores
404 { error: "Publicación no encontrada" }
```

### POST /posts 🔒

```js
// request body
PostInput                   // el vendedor se obtiene del token

// response 201
Post

// errores
400 { error: "Faltan campos obligatorios o son inválidos" }
```

### PUT /posts/:id 🔒

```js
// request params: id (Number)
// request body
PostInput

// response 200
Post

// errores
400 { error: "Faltan campos obligatorios o son inválidos" }
403 { error: "No puedes modificar una publicación de otra persona" }
404 { error: "Publicación no encontrada" }
```

### DELETE /posts/:id 🔒

```js
// request params: id (Number)
// response 204 (sin contenido)

// errores
403 { error: "No puedes eliminar una publicación de otra persona" }
404 { error: "Publicación no encontrada" }
```

### GET /me/posts 🔒

```js
// request: sin body
// response 200
{ results: [ PostCard ] }
```

## Favoritos

### GET /me/favorites 🔒

```js
// request: sin body
// response 200
{ results: [ PostCard ] }
```

### POST /me/favorites 🔒

```js
// request body
{ post_id: Number }

// response 201
{ id: Number, user_id: Number, post_id: Number }

// errores
400 { error: "Debes enviar post_id" }
404 { error: "Publicación no encontrada" }
409 { error: "La publicación ya está en tus favoritos" }
```

### DELETE /me/favorites/:post_id 🔒

```js
// request params: post_id (Number)
// response 204 (sin contenido)

// errores
404 { error: "La publicación no está en tus favoritos" }
```

## Sesión en el frontend

1. `POST /login` devuelve `token` y `user`.
2. Se guardan en un Context de React (`UserContext`); el token también en `localStorage`.
3. Al recargar la página, si hay token se recupera el usuario con `GET /me`.
4. Un componente `PrivateRoute` redirige a `/login` si no hay sesión.
5. Con «Salir» o ante un `401`, se borra el token y el usuario del Context.

El botón «Contactar a quien vende» no usa una ruta propia: abre el correo (`mailto:`) o WhatsApp con los datos de `seller`.

# Michi Market · Backend (Hito 3)

API REST del marketplace de artículos y accesorios para gatos, con Express, PostgreSQL y JWT. Sigue el [contrato de la API](https://github.com/Iahn02/michi-market/blob/main/hito-1-diseno-y-prototipo/5-api/contrato-api.md) definido en el Hito 1.

**Integrante:** Iahn Vera

En producción: `https://michi-market-api.onrender.com`

## Requisitos

Node.js 22.12 o superior y PostgreSQL en marcha.

## Instalación

```bash
npm install
```

```bash
createdb -U postgres michimarket
```

```bash
psql -U postgres -d michimarket -f script.sql
```

`script.sql` borra y vuelve a crear las tablas, con datos de ejemplo.

```bash
cp .env.example .env
```

En `.env`, cambia `JWT_SECRET` y ajusta los datos de conexión si no usas el usuario `postgres` sin contraseña.

## Ejecutar

```bash
npm start
```

La API queda en <http://localhost:3000>.

## Tests

```bash
npm test
```

No necesitan `.env`. Crean y reinician su propia base, `michimarket_test`, así que el usuario de PostgreSQL debe poder crear bases. Para otra conexión, define `PGUSER`, `PGPASSWORD`, `PGHOST` o `PGPORT`.

## Cuentas de prueba

| Correo | Contraseña |
|---|---|
| `camila@michimarket.cl` | `michi123` |
| `diego@michimarket.cl` | `michi123` |

## Rutas

🔒 exige el header `Authorization: Bearer <token>`.

| Método | Ruta | 🔒 | Ejemplo de body o query |
|---|---|---|---|
| POST | `/users` | | `{"name":"Ana","email":"ana@correo.cl","password":"secreta1"}` |
| POST | `/login` | | `{"email":"camila@michimarket.cl","password":"michi123"}` |
| GET | `/me` | 🔒 | |
| GET | `/categories` | 🔒 | |
| GET | `/posts` | 🔒 | `?category_id=2,4&max_price=10000&order=price_asc&page=1` |
| GET | `/posts/:id` | 🔒 | |
| POST | `/posts` | 🔒 | `{"category_id":2,"title":"Túnel","description":"Plegable","price":7990,"condition":"nuevo","comuna":"Ñuñoa","image_url":"/images/juguetes.svg"}` |
| PUT | `/posts/:id` | 🔒 | Mismo body que `POST /posts` |
| DELETE | `/posts/:id` | 🔒 | |
| GET | `/me/posts` | 🔒 | |
| GET | `/me/favorites` | 🔒 | |
| POST | `/me/favorites` | 🔒 | `{"post_id":3}` |
| DELETE | `/me/favorites/:post_id` | 🔒 | |

Estas rutas se pueden probar con Thunder Client: inicia sesión con `POST /login` y usa el `token` en la pestaña *Auth → Bearer*.

## Dónde está cada requerimiento

| Requerimiento | Dónde verlo |
|---|---|
| Proyecto npm y dependencias | `package.json` |
| PostgreSQL con `pg` | `db.js` y `consultas.js` (consultas parametrizadas) |
| Autenticación y autorización con JWT | `POST /login` en `app.js`, `verificarToken`, y `exigirDueno` en `consultas.js` |
| CORS | `app.js` |
| Middlewares | `middlewares.js`: token, credenciales, datos de entrada y errores |
| Tests con Jest y Supertest | `tests/api.test.js` |

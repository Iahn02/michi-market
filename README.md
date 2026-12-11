# Michi Market

Proyecto final del bootcamp: marketplace de artículos y accesorios para gatos. Las personas registradas publican productos, exploran la tienda, guardan favoritos y contactan a quien vende.

## En producción

**Aplicación:** <https://michi-market.onrender.com>

API: `https://michi-market-api.onrender.com`

Cuenta de prueba: `camila@michimarket.cl` / `michi123`

El plan gratuito de Render duerme la API tras 15 minutos sin uso, así que la primera carga puede tardar cerca de un minuto. La base de datos gratuita caduca el 10 de enero de 2027.

## Hitos

| Hito | Carpeta |
|---|---|
| 1. Diseño y prototipo | [hito-1-diseno-y-prototipo](hito-1-diseno-y-prototipo/README.md) |
| 2. Desarrollo frontend | [frontend](frontend/README.md) |
| 3. Desarrollo backend | [backend](backend/README.md) |
| 4. Integración y despliegue | [render.yaml](render.yaml) (ver [Despliegue](#despliegue)) |

## Despliegue

[`render.yaml`](render.yaml) es un Blueprint de Render que crea la base PostgreSQL, la API (`backend/`) y el sitio estático (`frontend/`). Cada push a `main` actualiza los servicios.

- Render genera `JWT_SECRET` y enlaza `DATABASE_URL`: no hay secretos en el repositorio.
- `backend/init-db.js` crea las tablas y los datos de ejemplo solo si la base está vacía.
- `VITE_API_URL` (en el sitio) y `CORS_ORIGIN` (en la API) conectan ambos lados.

## Regenerar los bocetos y diagramas

Requiere macOS (usa la fuente Arial del sistema), Python 3 y Pillow.

```bash
python3 generar_diagramas.py
```

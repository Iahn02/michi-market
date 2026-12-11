# Michi Market · Hito 1: Diseño y prototipo

Marketplace de artículos y accesorios para gatos: las personas registradas publican productos nuevos o usados, exploran la tienda, guardan favoritos y contactan a quien vende.

**Integrantes:** _(completar: 2 a 3 personas)_

## Contenido de la entrega

| Requerimiento | Archivo |
|---|---|
| 1. Boceto de las vistas | [1-bocetos/bocetos-completos.pdf](1-bocetos/bocetos-completos.pdf) (y cada vista en PNG) |
| 2. Navegación pública y privada | [2-navegacion/mapa-de-navegacion.png](2-navegacion/mapa-de-navegacion.png) |
| 3. Dependencias | [3-dependencias/dependencias.md](3-dependencias/dependencias.md) |
| 4. Tablas y relaciones | [4-base-de-datos/diagrama-entidad-relacion.png](4-base-de-datos/diagrama-entidad-relacion.png) y [schema.sql](4-base-de-datos/schema.sql) |
| 5. Contrato de la API REST | [5-api/contrato-api.md](5-api/contrato-api.md) |

## Vistas

| # | Vista | Ruta | Acceso |
|---|---|---|---|
| 1 | Página principal | `/` | Pública |
| 2 | Registro de usuarios | `/registro` | Pública |
| 3 | Inicio de sesión | `/login` | Pública |
| 4 | Galería de publicaciones | `/tienda` | Privada |
| 5 | Detalle de una publicación | `/publicaciones/:id` | Privada |
| 6 | Mi perfil | `/perfil` | Privada |
| 7 | Crear / editar publicación | `/publicar`, `/publicaciones/:id/editar` | Privada |
| 8 | Mis publicaciones | `/mis-publicaciones` | Privada |
| 9 | Mis favoritos | `/favoritos` | Privada |

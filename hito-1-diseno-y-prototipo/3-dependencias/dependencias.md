# Michi Market · Dependencias del proyecto

Base: **Node.js 22** y **PostgreSQL 17**. Framework CSS elegido: **Bootstrap 5**.

## Frontend (React + Vite)

| Dependencia | Tipo | Para qué se usa |
|---|---|---|
| `react` | producción | Construir la interfaz con componentes. La sesión se maneja con Context. |
| `react-dom` | producción | Renderizar React en el navegador. |
| `react-router-dom` | producción | Navegación entre vistas y protección de las rutas privadas. |
| `axios` | producción | Peticiones HTTP a la API, enviando el token JWT. |
| `bootstrap` | producción | Estilos y diseño responsivo. |
| `react-bootstrap` | producción | Componentes de Bootstrap para React (navbar, cards, formularios, modal). |
| `vite` | desarrollo | Servidor de desarrollo y build. |
| `@vitejs/plugin-react` | desarrollo | Soporte de JSX y recarga rápida en Vite. |

## Backend (API REST)

| Dependencia | Tipo | Para qué se usa |
|---|---|---|
| `express` | producción | Servidor y rutas de la API. |
| `pg` | producción | Conexión y consultas parametrizadas a PostgreSQL. |
| `jsonwebtoken` | producción | Crear y verificar los tokens JWT. |
| `bcryptjs` | producción | Encriptar y comparar contraseñas. |
| `cors` | producción | Permitir peticiones desde el frontend. |
| `dotenv` | producción | Leer variables de entorno (`.env`): base de datos y llave JWT. |
| `jest` | desarrollo | Ejecutar los tests. |
| `supertest` | desarrollo | Probar las rutas de la API. |

## Instalación

```bash
npm install react react-dom react-router-dom axios bootstrap react-bootstrap
```

```bash
npm install -D vite @vitejs/plugin-react
```

```bash
npm install express pg jsonwebtoken bcryptjs cors dotenv
```

```bash
npm install -D jest supertest
```

# Michi Market · Frontend (Hito 2)

Aplicación cliente en React del marketplace de artículos y accesorios para gatos.

**Integrante:** Iahn Vera

En producción: <https://michi-market.onrender.com>

## Ejecutar

Requiere Node.js 22.12 o superior.

```bash
npm install
```

```bash
npm run dev
```

Abre <http://localhost:5173>.

### Cuentas de prueba

| Correo | Contraseña |
|---|---|
| `camila@michimarket.cl` | `michi123` |
| `diego@michimarket.cl` | `michi123` |

También puedes registrar una cuenta nueva.

## Datos

La app tiene dos modos:

- **API simulada (por defecto).** `src/services/mockAdapter.js` responde las 13 rutas del [contrato de la API](https://github.com/Iahn02/michi-market/blob/main/hito-1-diseno-y-prototipo/5-api/contrato-api.md) y guarda los cambios en `localStorage`. Para volver a los datos iniciales, borra los datos del sitio en el navegador.
- **API real.** Levanta el [backend](https://github.com/Iahn02/michi-market/tree/main/backend), copia `.env.example` como `.env`, define `VITE_API_URL=http://localhost:3000` y reinicia `npm run dev`.

## Dónde está cada requerimiento

| Requerimiento | Dónde verlo |
|---|---|
| Proyecto creado con `npx` y dependencias | `npx create-vite@latest frontend --template react`; `package.json` |
| React Router y redirección programática | `src/App.jsx`, `src/components/RouteGuards.jsx`, `useNavigate` en `Login`, `Register`, `PostEditor` y `AppNavbar` |
| Props y renderizado dinámico | `ProductCard`, `ProductGrid`, `PostForm`, `FormField`, `EmptyState` |
| Hooks | `useState`, `useEffect`, `useCallback`, `useMemo`, `useContext` y los propios en `src/hooks/` |
| Context | `AuthProvider` (sesión) y `PostsProvider` (categorías, favoritos, mis publicaciones y filtros) |

## Rutas

| Ruta | Acceso |
|---|---|
| `/` | Pública |
| `/registro`, `/login` | Pública (con sesión redirigen a la tienda) |
| `/tienda`, `/publicaciones/:id`, `/publicaciones/:id/editar` | Privada |
| `/perfil`, `/publicar`, `/mis-publicaciones`, `/favoritos` | Privada |

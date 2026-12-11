// Datos de ejemplo para la API simulada. Las categorías son las de schema.sql.
export const categories = ['Alimento', 'Juguetes', 'Rascadores', 'Camas', 'Higiene', 'Accesorios', 'Transporte']
  .map((name, index) => ({ id: index + 1, name }))

const users = [
  { id: 1, name: 'Camila Rojas', email: 'camila@michimarket.cl', password: 'michi123', phone: '+56 9 1234 5678', picture_url: null, created_at: '2026-10-02T12:00:00Z' },
  { id: 2, name: 'Diego Soto', email: 'diego@michimarket.cl', password: 'michi123', phone: '+56 9 8765 4321', picture_url: null, created_at: '2026-11-15T12:00:00Z' }
]

// [user_id, category_id, título, precio, estado, comuna, descripción]
const rows = [
  [1, 3, 'Rascador torre 90 cm', 18000, 'usado', 'Ñuñoa', 'Torre de tres niveles con postes de sisal. Muy firme, ideal para gatos grandes.'],
  [2, 2, 'Caña con plumas', 3500, 'nuevo', 'Maipú', 'Juguete interactivo con plumas de colores y cascabel.'],
  [2, 4, 'Cama iglú gris', 12000, 'usado', 'Providencia', 'Cama cerrada y abrigada, lavada y en buen estado.'],
  [2, 5, 'Arenero con tapa', 9990, 'usado', 'La Florida', 'Arenero cubierto con puerta batiente y pala incluida.'],
  [2, 6, 'Collar con cascabel', 2500, 'nuevo', 'Santiago', 'Collar ajustable con broche de seguridad.'],
  [2, 7, 'Mochila transportadora', 22000, 'nuevo', 'Macul', 'Mochila con ventana panorámica y buena ventilación.'],
  [1, 6, 'Fuente de agua', 14000, 'usado', 'Ñuñoa', 'Fuente silenciosa de 2 litros con filtro nuevo.'],
  [1, 2, 'Ratones de juguete x6', 4000, 'nuevo', 'Ñuñoa', 'Pack de seis ratones de tela.'],
  [1, 4, 'Manta polar michi', 6000, 'nuevo', 'Ñuñoa', 'Manta suave de 60 x 80 cm.'],
  [2, 1, 'Alimento seco 3 kg', 13500, 'nuevo', 'Maipú', 'Saco sellado para gato adulto, sabor salmón.']
]

const images = ['alimento', 'juguetes', 'rascadores', 'camas', 'higiene', 'accesorios', 'transporte']

export const createSeed = () => ({
  users,
  posts: rows.map(([userId, categoryId, title, price, condition, comuna, description], index) => ({
    id: index + 1,
    user_id: userId,
    category_id: categoryId,
    title,
    price,
    condition,
    comuna,
    description,
    image_url: `/images/${images[categoryId - 1]}.svg`,
    created_at: new Date(Date.UTC(2026, 11, 10 - index)).toISOString()
  })),
  favorites: [{ id: 1, user_id: 1, post_id: 3 }, { id: 2, user_id: 1, post_id: 6 }]
})

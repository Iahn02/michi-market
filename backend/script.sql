-- Michi Market: esquema del Hito 1 y datos de ejemplo.
-- ATENCIÓN: borra y vuelve a crear las tablas.
-- Uso: createdb michimarket && psql -d michimarket -f script.sql

DROP TABLE IF EXISTS favorites, posts, categories, users CASCADE;

CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  email       VARCHAR(120) NOT NULL UNIQUE,
  password    VARCHAR(60)  NOT NULL,          -- hash bcrypt, nunca texto plano
  phone       VARCHAR(20),
  picture_url TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE posts (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  category_id INTEGER      NOT NULL REFERENCES categories (id),
  title       VARCHAR(100) NOT NULL,
  description TEXT         NOT NULL,
  price       INTEGER      NOT NULL CHECK (price > 0),   -- pesos chilenos
  condition   VARCHAR(5)   NOT NULL CHECK (condition IN ('nuevo', 'usado')),
  comuna      VARCHAR(60)  NOT NULL,
  image_url   TEXT         NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE favorites (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  post_id    INTEGER     NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, post_id)
);

INSERT INTO categories (name) VALUES
  ('Alimento'), ('Juguetes'), ('Rascadores'), ('Camas'),
  ('Higiene'), ('Accesorios'), ('Transporte');

-- Datos de ejemplo. Las contraseñas están guardadas como hash bcrypt.
INSERT INTO users (name, email, password, phone, picture_url, created_at) VALUES
  ('Camila Rojas', 'camila@michimarket.cl', '$2b$10$0QG2wh.0Tmc6lZUnUZQWiemfeH85Kdwa7fpFDiwbsKoo9FHynd4Pm', '+56 9 1234 5678', NULL, '2026-10-02T12:00:00Z'),
  ('Diego Soto', 'diego@michimarket.cl', '$2b$10$DMZWezBFjRqEn5dwCxTFBOdYc1rh0MNcQHOqlrvgxov1018zN/00i', '+56 9 8765 4321', NULL, '2026-11-15T12:00:00Z');

INSERT INTO posts (user_id, category_id, title, description, price, condition, comuna, image_url, created_at) VALUES
  (1, 3, 'Rascador torre 90 cm', 'Torre de tres niveles con postes de sisal. Muy firme, ideal para gatos grandes.', 18000, 'usado', 'Ñuñoa', '/images/rascadores.svg', '2026-12-10T00:00:00.000Z'),
  (2, 2, 'Caña con plumas', 'Juguete interactivo con plumas de colores y cascabel.', 3500, 'nuevo', 'Maipú', '/images/juguetes.svg', '2026-12-09T00:00:00.000Z'),
  (2, 4, 'Cama iglú gris', 'Cama cerrada y abrigada, lavada y en buen estado.', 12000, 'usado', 'Providencia', '/images/camas.svg', '2026-12-08T00:00:00.000Z'),
  (2, 5, 'Arenero con tapa', 'Arenero cubierto con puerta batiente y pala incluida.', 9990, 'usado', 'La Florida', '/images/higiene.svg', '2026-12-07T00:00:00.000Z'),
  (2, 6, 'Collar con cascabel', 'Collar ajustable con broche de seguridad.', 2500, 'nuevo', 'Santiago', '/images/accesorios.svg', '2026-12-06T00:00:00.000Z'),
  (2, 7, 'Mochila transportadora', 'Mochila con ventana panorámica y buena ventilación.', 22000, 'nuevo', 'Macul', '/images/transporte.svg', '2026-12-05T00:00:00.000Z'),
  (1, 6, 'Fuente de agua', 'Fuente silenciosa de 2 litros con filtro nuevo.', 14000, 'usado', 'Ñuñoa', '/images/accesorios.svg', '2026-12-04T00:00:00.000Z'),
  (1, 2, 'Ratones de juguete x6', 'Pack de seis ratones de tela.', 4000, 'nuevo', 'Ñuñoa', '/images/juguetes.svg', '2026-12-03T00:00:00.000Z'),
  (1, 4, 'Manta polar michi', 'Manta suave de 60 x 80 cm.', 6000, 'nuevo', 'Ñuñoa', '/images/camas.svg', '2026-12-02T00:00:00.000Z'),
  (2, 1, 'Alimento seco 3 kg', 'Saco sellado para gato adulto, sabor salmón.', 13500, 'nuevo', 'Maipú', '/images/alimento.svg', '2026-12-01T00:00:00.000Z');

INSERT INTO favorites (user_id, post_id) VALUES
  (1, 3),
  (1, 6);

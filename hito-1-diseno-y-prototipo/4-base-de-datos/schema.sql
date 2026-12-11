-- Michi Market: marketplace de artículos y accesorios para gatos (PostgreSQL)
-- Uso: createdb michimarket && psql -d michimarket -f schema.sql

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

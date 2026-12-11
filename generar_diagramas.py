"""Genera los bocetos y diagramas (PNG/PDF) del Hito 1. Uso: python3 generar_diagramas.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / "hito-1-diseno-y-prototipo"
S = 2  # escala para que el texto se vea nítido

INK, MUTED, LINE, FILL, WHITE = "#222831", "#6b7280", "#c5cad3", "#eef0f3", "#ffffff"
ACCENT, ACCENT_SOFT = "#e8742c", "#fdeedf"
PUB, PUB_SOFT, PRIV, PRIV_SOFT = "#2f7d4f", "#e6f4ec", "#5b4bb7", "#eeebfa"


class Canvas:
    def __init__(self, w, h):
        self.img = Image.new("RGB", (w * S, h * S), WHITE)
        self.d = ImageDraw.Draw(self.img)

    def font(self, size, bold=False):
        name = "Arial Bold.ttf" if bold else "Arial.ttf"
        return ImageFont.truetype(f"/System/Library/Fonts/Supplemental/{name}", size * S)

    def box(self, x, y, w, h, fill=WHITE, outline=LINE, r=6, width=1):
        self.d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], r * S, fill, outline, width * S)

    def text(self, x, y, s, size=14, color=INK, bold=False, anchor="la"):
        self.d.text((x * S, y * S), s, color, self.font(size, bold), anchor)

    def line(self, pts, color=LINE, width=1, arrow=False):
        self.d.line([(x * S, y * S) for x, y in pts], color, width * S, "curve")
        if arrow:
            (x0, y0), (x, y) = pts[-2], pts[-1]
            dx, dy = x - x0, y - y0
            n = (dx * dx + dy * dy) ** 0.5
            ux, uy = dx / n, dy / n
            self.d.polygon([(x * S, y * S),
                            ((x - 10 * ux - 5 * uy) * S, (y - 10 * uy + 5 * ux) * S),
                            ((x - 10 * ux + 5 * uy) * S, (y - 10 * uy - 5 * ux) * S)], color)

    def button(self, x, y, w, label, primary=True, h=36):
        self.box(x, y, w, h, ACCENT if primary else WHITE, ACCENT)
        self.text(x + w / 2, y + h / 2, label, 13, WHITE if primary else ACCENT, True, "mm")

    def field(self, x, y, w, label, hint="", h=36):
        self.text(x, y, label, 12, INK, True)
        self.box(x, y + 18, w, h)
        self.text(x + 10, y + 36, hint, 12, MUTED, anchor="lm")

    def image(self, x, y, w, h, label="Imagen"):
        self.box(x, y, w, h, FILL)
        self.line([(x, y), (x + w, y + h)])
        self.line([(x + w, y), (x, y + h)])
        tw = self.d.textlength(label, self.font(12)) / S + 16
        self.box(x + w / 2 - tw / 2, y + h / 2 - 11, tw, 22, WHITE)
        self.text(x + w / 2, y + h / 2, label, 12, MUTED, anchor="mm")

    def save(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.img.save(path)


# ---------------------------------------------------------------- bocetos
W, H = 1200, 860


def screen(title, route, private):
    c = Canvas(W, H)
    c.text(40, 22, title, 24, bold=True)
    c.text(40, 54, f"Ruta: {route}", 13, MUTED)
    color, soft, label = (PRIV, PRIV_SOFT, "VISTA PRIVADA") if private else (PUB, PUB_SOFT, "VISTA PÚBLICA")
    c.box(1010, 28, 150, 32, soft, color, 16)
    c.text(1085, 44, label, 12, color, True, "mm")
    c.box(40, 84, 1120, 752, WHITE, INK, 10)
    # navbar
    c.box(41, 85, 1118, 54, FILL, FILL, 9)
    c.line([(40, 139), (1160, 139)])
    # logo: cabeza de gato
    c.d.polygon([(62 * S, 108 * S), (65 * S, 96 * S), (74 * S, 104 * S)], ACCENT)
    c.d.polygon([(82 * S, 104 * S), (91 * S, 96 * S), (94 * S, 108 * S)], ACCENT)
    c.d.ellipse([60 * S, 100 * S, 96 * S, 128 * S], ACCENT)
    c.text(106, 112, "Michi Market", 17, bold=True, anchor="lm")
    if private:
        for x, item in [(610, "Tienda"), (710, "Favoritos"), (820, "Mi perfil")]:
            c.text(x, 112, item, 14, anchor="lm")
        c.button(930, 95, 110, "+ Publicar", h=34)
        c.text(1070, 112, "Salir", 14, MUTED, anchor="lm")
    else:
        c.button(900, 95, 110, "Regístrate", primary=False, h=34)
        c.button(1020, 95, 120, "Iniciar sesión", h=34)
    return c


def card(c, x, y, w, title, price, meta, heart=True, actions=False):
    c.box(x, y, w, 262)
    c.image(x + 8, y + 8, w - 16, 140, "Foto del producto")
    c.text(x + 12, y + 160, title, 14, bold=True)
    c.text(x + 12, y + 182, price, 16, ACCENT, True)
    c.text(x + 12, y + 206, meta, 12, MUTED)
    if actions:
        c.button(x + 12, y + 226, 76, "Editar", primary=False, h=28)
        c.button(x + 96, y + 226, 76, "Eliminar", primary=False, h=28)
    else:
        c.button(x + 12, y + 226, 110, "Ver detalle", h=28)
        if heart:
            c.text(x + w - 22, y + 240, "♥", 20, ACCENT, anchor="mm")


def home():
    c = screen("1. Página principal", "/", False)
    c.box(70, 165, 1060, 300, ACCENT_SOFT, ACCENT_SOFT)
    c.text(110, 220, "Todo para tu michi,", 36, bold=True)
    c.text(110, 264, "de gatolovers para gatolovers", 36, bold=True)
    c.text(110, 322, "Compra y vende alimento, juguetes, rascadores y accesorios.", 16, MUTED)
    c.button(110, 365, 170, "Crear mi cuenta", h=44)
    c.button(295, 365, 150, "Ya tengo cuenta", primary=False, h=44)
    c.image(740, 190, 360, 250, "Foto hero: gato")
    c.text(600, 495, "Categorías", 20, bold=True, anchor="ma")
    for i, name in enumerate(["Alimento", "Juguetes", "Rascadores", "Camas", "Higiene", "Accesorios"]):
        x = 85 + i * 176
        c.image(x, 535, 150, 100, "Ícono")
        c.text(x + 75, 645, name, 14, anchor="ma")
    for i, (t, s) in enumerate([("1. Regístrate", "Crea tu cuenta gratis"),
                                ("2. Publica o explora", "Sube productos o busca"),
                                ("3. Contacta", "Habla directo con quien vende")]):
        x = 85 + i * 350
        c.box(x, 685, 330, 70)
        c.text(x + 165, 700, t, 15, bold=True, anchor="ma")
        c.text(x + 165, 726, s, 12, MUTED, anchor="ma")
    c.box(41, 785, 1118, 50, FILL, FILL, 9)
    c.text(600, 810, "Footer: Michi Market · contacto · redes sociales", 12, MUTED, anchor="mm")
    return c


def register():
    c = screen("2. Registro de usuarios", "/registro", False)
    c.image(70, 170, 470, 640, "Foto: gato")
    c.text(640, 180, "Crea tu cuenta", 26, bold=True)
    for i, (label, hint) in enumerate([("Nombre", "Ej: Camila Rojas"), ("Correo electrónico", "correo@ejemplo.cl"),
                                       ("Contraseña", "Mínimo 6 caracteres"), ("Repetir contraseña", "••••••"),
                                       ("Teléfono (opcional)", "+56 9 1234 5678"),
                                       ("URL de foto de perfil (opcional)", "https://...")]):
        c.field(640, 235 + i * 76, 440, label, hint)
    c.button(640, 705, 440, "Registrarme", h=44)
    c.text(860, 772, "¿Ya tienes cuenta? Inicia sesión", 13, ACCENT, anchor="ma")
    return c


def login():
    c = screen("3. Inicio de sesión", "/login", False)
    c.box(380, 220, 440, 440)
    c.text(600, 260, "Iniciar sesión", 26, bold=True, anchor="ma")
    c.field(420, 330, 360, "Correo electrónico", "correo@ejemplo.cl")
    c.field(420, 410, 360, "Contraseña", "••••••")
    c.box(420, 480, 360, 34, "#fdecec", "#e5a3a3")
    c.text(600, 497, "Mensaje de error: correo o contraseña incorrectos", 12, "#a33", anchor="mm")
    c.button(420, 535, 360, "Entrar", h=44)
    c.text(600, 610, "¿No tienes cuenta? Regístrate", 13, ACCENT, anchor="ma")
    return c


def gallery():
    c = screen("4. Galería de publicaciones (Tienda)", "/tienda", True)
    c.box(70, 165, 220, 645)
    c.text(90, 185, "Filtros", 18, bold=True)
    c.text(90, 225, "Categoría", 12, bold=True)
    for i, name in enumerate(["Alimento", "Juguetes", "Rascadores", "Camas", "Higiene", "Accesorios", "Transporte"]):
        c.box(90, 248 + i * 28, 16, 16, r=3)
        c.text(115, 256 + i * 28, name, 13, anchor="lm")
    c.field(90, 460, 180, "Precio mínimo", "$ 0")
    c.field(90, 535, 180, "Precio máximo", "$ 50.000")
    c.field(90, 610, 180, "Estado", "Todos ▼")
    c.button(90, 690, 180, "Aplicar filtros")
    c.box(310, 165, 600, 36)
    c.text(325, 183, "Buscar productos para gato...", 13, MUTED, anchor="lm")
    c.box(930, 165, 200, 36)
    c.text(945, 183, "Ordenar: más nuevos ▼", 13, anchor="lm")
    items = [("Rascador torre 90 cm", "$18.000", "Usado · Ñuñoa"), ("Caña con plumas", "$3.500", "Nuevo · Maipú"),
             ("Cama iglú gris", "$12.000", "Usado · Providencia"), ("Arenero con tapa", "$9.990", "Usado · La Florida"),
             ("Collar con cascabel", "$2.500", "Nuevo · Santiago"), ("Mochila transportadora", "$22.000", "Nuevo · Macul")]
    for i, item in enumerate(items):
        card(c, 310 + (i % 3) * 280, 218 + (i // 3) * 278, 260, *item)
    c.text(720, 800, "‹ Anterior    1   2   3    Siguiente ›", 13, MUTED, anchor="mm")
    return c


def detail():
    c = screen("5. Vista de detalle de una publicación", "/publicaciones/:id", True)
    c.text(70, 160, "‹ Volver a la tienda", 13, ACCENT)
    c.image(70, 195, 540, 560, "Imagen de la publicación")
    c.box(650, 195, 110, 26, ACCENT_SOFT, ACCENT_SOFT, 13)
    c.text(705, 208, "Rascadores", 12, ACCENT, True, "mm")
    c.text(650, 240, "Rascador torre 90 cm", 28, bold=True)
    c.text(650, 285, "$18.000", 30, ACCENT, True)
    c.text(650, 335, "Estado: Usado   ·   Comuna: Ñuñoa   ·   Publicado: 10/12/2026", 13, MUTED)
    c.text(650, 375, "Descripción", 15, bold=True)
    for i, w in enumerate([470, 455, 480, 300]):
        c.box(650, 405 + i * 22, w, 10, FILL, FILL, 4)
    c.button(650, 510, 230, "♥ Agregar a favoritos", primary=False, h=44)
    c.box(650, 580, 480, 175)
    c.text(670, 598, "Vendido por", 12, MUTED)
    c.d.ellipse([670 * S, 622 * S, 720 * S, 672 * S], FILL, LINE)
    c.text(735, 632, "Camila Rojas", 16, bold=True)
    c.text(735, 655, "camila@ejemplo.cl · +56 9 1234 5678", 13, MUTED)
    c.button(670, 695, 440, "Contactar a quien vende", h=40)
    return c


def profile():
    c = screen("6. Mi perfil", "/perfil", True)
    c.box(300, 175, 600, 420)
    c.d.ellipse([540 * S, 200 * S, 660 * S, 320 * S], FILL, LINE)
    c.text(600, 260, "Foto", 12, MUTED, anchor="mm")
    c.text(600, 340, "Camila Rojas", 24, bold=True, anchor="ma")
    c.text(600, 378, "camila@ejemplo.cl · +56 9 1234 5678", 14, MUTED, anchor="ma")
    c.text(600, 402, "Miembro desde diciembre 2026", 13, MUTED, anchor="ma")
    for x, num, label in [(360, "4", "Mis publicaciones"), (620, "7", "Mis favoritos")]:
        c.box(x, 445, 220, 110, ACCENT_SOFT, ACCENT)
        c.text(x + 110, 465, num, 34, ACCENT, True, "ma")
        c.text(x + 110, 515, label, 14, bold=True, anchor="ma")
    c.button(300, 625, 600, "+ Crear nueva publicación", h=48)
    return c


def post_form():
    c = screen("7. Formulario para crear una publicación", "/publicar  (editar: /publicaciones/:id/editar)", True)
    c.text(70, 165, "Publica un producto para gatos", 24, bold=True)
    c.field(70, 215, 640, "Título", "Ej: Rascador torre 90 cm")
    c.field(70, 295, 310, "Categoría", "Selecciona ▼")
    c.field(400, 295, 310, "Estado", "Nuevo / Usado ▼")
    c.field(70, 375, 310, "Precio (CLP)", "$ 0")
    c.field(400, 375, 310, "Comuna", "Ej: Ñuñoa")
    c.field(70, 455, 640, "Descripción", "Cuenta detalles del producto...", h=140)
    c.field(70, 640, 640, "URL de la imagen", "https://...")
    c.button(70, 730, 200, "Publicar", h=44)
    c.button(285, 730, 140, "Cancelar", primary=False, h=44)
    c.text(750, 215, "Vista previa", 14, bold=True)
    card(c, 750, 245, 340, "Título del producto", "$0", "Estado · Comuna")
    return c


def my_posts():
    c = screen("8. Mis publicaciones", "/mis-publicaciones", True)
    c.text(70, 170, "Mis publicaciones (4)", 24, bold=True)
    c.button(950, 165, 180, "+ Nueva publicación")
    items = [("Rascador torre 90 cm", "$18.000", "Usado · Ñuñoa"), ("Fuente de agua", "$14.000", "Usado · Ñuñoa"),
             ("Ratones de juguete x6", "$4.000", "Nuevo · Ñuñoa"), ("Manta polar michi", "$6.000", "Nuevo · Ñuñoa")]
    for i, item in enumerate(items):
        card(c, 70 + i * 268, 230, 255, *item, actions=True)
    c.box(350, 560, 500, 160, WHITE, INK)
    c.text(600, 590, "¿Eliminar esta publicación?", 17, bold=True, anchor="ma")
    c.text(600, 620, "Ventana de confirmación al presionar «Eliminar»", 12, MUTED, anchor="ma")
    c.button(440, 660, 150, "Cancelar", primary=False)
    c.button(610, 660, 150, "Sí, eliminar")
    return c


def favorites():
    c = screen("9. Mis favoritos", "/favoritos", True)
    c.text(70, 170, "Mis favoritos (3)", 24, bold=True)
    items = [("Cama iglú gris", "$12.000", "Usado · Providencia"), ("Caña con plumas", "$3.500", "Nuevo · Maipú"),
             ("Mochila transportadora", "$22.000", "Nuevo · Macul")]
    for i, item in enumerate(items):
        card(c, 70 + i * 268, 230, 255, *item)
    c.text(70, 520, "El ♥ quita la publicación de favoritos.", 13, MUTED)
    c.box(70, 560, 1060, 120, FILL)
    c.text(600, 605, "Estado vacío: «Aún no tienes favoritos»", 15, bold=True, anchor="mm")
    c.text(600, 635, "Botón «Ir a la tienda»", 13, ACCENT, anchor="mm")
    return c


# ---------------------------------------------------------------- navegación
def navigation():
    c = Canvas(1300, 900)
    c.text(40, 25, "Michi Market · Mapa de navegación", 24, bold=True)

    def node(x, y, title, route, color, w=220):
        c.box(x, y, w, 62, WHITE, color, 8, 2)
        c.text(x + w / 2, y + 21, title, 15, bold=True, anchor="mm")
        c.text(x + w / 2, y + 43, route, 12, MUTED, anchor="mm")

    c.box(40, 75, 1220, 255, PUB_SOFT, PUB, 12)
    c.text(60, 90, "SECCIÓN PÚBLICA  (sin sesión)", 15, PUB, True)
    node(540, 115, "Página principal", "/", PUB)
    node(270, 240, "Registro", "/registro", PUB)
    node(810, 240, "Inicio de sesión", "/login", PUB)
    c.line([(540, 146), (380, 146), (380, 240)], PUB, 2, True)
    c.line([(760, 146), (920, 146), (920, 240)], PUB, 2, True)
    c.line([(490, 271), (810, 271)], PUB, 2, True)
    c.text(650, 255, "cuenta creada", 12, PUB, anchor="mm")

    c.box(40, 390, 1220, 470, PRIV_SOFT, PRIV, 12)
    c.text(60, 405, "SECCIÓN PRIVADA  (requiere sesión iniciada)", 15, PRIV, True)
    c.text(1240, 413, "Navbar en todas: Tienda · Favoritos · Mi perfil · + Publicar · Salir", 12, PRIV, anchor="rm")

    # login -> tienda
    c.line([(870, 302), (870, 360), (200, 360), (200, 450)], INK, 2, True)
    c.text(535, 346, "inicio de sesión correcto (se guarda el token)", 12, anchor="mm")
    # cerrar sesión -> home
    c.line([(1180, 390), (1180, 130), (760, 130)], MUTED, 2, True)
    c.text(1170, 350, "«Salir» (borra el token)", 12, MUTED, anchor="rm")

    node(90, 450, "Tienda (galería)", "/tienda", PRIV)
    node(600, 450, "Mi perfil", "/perfil", PRIV)
    node(350, 600, "Mis favoritos", "/favoritos", PRIV)
    node(620, 600, "Mis publicaciones", "/mis-publicaciones", PRIV)
    node(920, 600, "Crear publicación", "/publicar", PRIV)
    node(620, 750, "Editar publicación", "/publicaciones/:id/editar", PRIV)
    node(90, 750, "Detalle de publicación", "/publicaciones/:id", PRIV)

    # perfil -> hijos
    c.line([(710, 512), (710, 560), (460, 560), (460, 600)], PRIV, 2, True)
    c.line([(730, 512), (730, 600)], PRIV, 2, True)
    c.line([(750, 512), (750, 560), (1030, 560), (1030, 600)], PRIV, 2, True)
    # al detalle
    c.line([(150, 512), (150, 750)], PRIV, 2, True)
    c.line([(350, 631), (230, 631), (230, 750)], PRIV, 2, True)
    c.line([(660, 662), (660, 710), (280, 710), (280, 750)], PRIV, 2, True)
    # editar
    c.line([(730, 662), (730, 750)], PRIV, 2, True)
    # publicar -> detalle
    c.line([(1030, 662), (1030, 835), (200, 835), (200, 812)], PRIV, 2, True)
    c.text(800, 822, "al publicar, abre el detalle creado", 12, PRIV, anchor="mm")

    c.text(40, 875, "Si alguien sin sesión entra a una ruta privada, se redirige a /login. "
                    "Con sesión activa, /login y /registro redirigen a /tienda.", 13, INK, anchor="lm")
    return c


# ---------------------------------------------------------------- base de datos
ROW = 30
TABLES = {
    "users": (60, 110, [("PK", "id", "SERIAL"), ("", "name", "VARCHAR(80) NOT NULL"),
                        ("UQ", "email", "VARCHAR(120) NOT NULL"), ("", "password", "VARCHAR(60) NOT NULL"),
                        ("", "phone", "VARCHAR(20)"), ("", "picture_url", "TEXT"),
                        ("", "created_at", "TIMESTAMPTZ NOT NULL")]),
    "posts": (520, 110, [("PK", "id", "SERIAL"), ("FK", "user_id", "INTEGER NOT NULL"),
                         ("FK", "category_id", "INTEGER NOT NULL"), ("", "title", "VARCHAR(100) NOT NULL"),
                         ("", "description", "TEXT NOT NULL"), ("", "price", "INTEGER NOT NULL"),
                         ("", "condition", "VARCHAR(5) NOT NULL"), ("", "comuna", "VARCHAR(60) NOT NULL"),
                         ("", "image_url", "TEXT NOT NULL"), ("", "created_at", "TIMESTAMPTZ NOT NULL")]),
    "categories": (980, 110, [("PK", "id", "SERIAL"), ("UQ", "name", "VARCHAR(40) NOT NULL")]),
    "favorites": (520, 560, [("PK", "id", "SERIAL"), ("FK", "user_id", "INTEGER NOT NULL"),
                             ("FK", "post_id", "INTEGER NOT NULL"), ("", "created_at", "TIMESTAMPTZ NOT NULL")]),
}
TW = 340


def er_diagram():
    c = Canvas(1380, 800)
    c.text(40, 25, "Michi Market · Modelo de datos (PostgreSQL)", 24, bold=True)
    for name, (x, y, cols) in TABLES.items():
        h = 38 + ROW * len(cols)
        c.box(x, y, TW, h, WHITE, INK, 6, 2)
        c.box(x, y, TW, 38, ACCENT, INK, 6, 2)
        c.text(x + TW / 2, y + 19, name, 17, WHITE, True, "mm")
        for i, (key, col, typ) in enumerate(cols):
            cy = y + 38 + ROW * i + ROW / 2
            if i:
                c.line([(x + 2, cy - ROW / 2), (x + TW - 2, cy - ROW / 2)], FILL)
            c.text(x + 10, cy, key, 11, ACCENT, True, "lm")
            c.text(x + 40, cy, col, 13, INK, key == "PK", "lm")
            c.text(x + TW - 10, cy, typ, 11, MUTED, anchor="rm")

    def rel(pts, one, many, label, lx, ly):
        c.line(pts, INK, 2)
        c.text(*one, "1", 16, ACCENT, True, "mm")
        c.text(*many, "N", 16, ACCENT, True, "mm")
        c.text(lx, ly, label, 12, MUTED, anchor="mm")

    def row_y(table, i):
        return TABLES[table][1] + 38 + ROW * i + ROW / 2

    rel([(400, row_y("users", 0)), (460, row_y("users", 0)), (460, row_y("posts", 1)), (520, row_y("posts", 1))],
        (412, row_y("users", 0) - 12), (508, row_y("posts", 1) - 12), "publica", 430, 215)
    rel([(980, row_y("categories", 0)), (920, row_y("categories", 0)), (920, row_y("posts", 2)),
         (860, row_y("posts", 2))],
        (968, row_y("categories", 0) - 12), (872, row_y("posts", 2) - 12), "clasifica", 955, 215)
    rel([(230, 358), (230, row_y("favorites", 1)), (520, row_y("favorites", 1))],
        (215, 375), (508, row_y("favorites", 1) - 12), "marca", 340, row_y("favorites", 1) - 12)
    rel([(690, 448), (690, 560)], (676, 464), (676, 544), "es marcada en", 750, 504)

    notes = ["users 1 — N posts", "categories 1 — N posts", "users N — M posts (vía favorites)", "",
             "UNIQUE (user_id, post_id) en favorites", "CHECK price > 0",
             "CHECK condition IN ('nuevo', 'usado')", "Borrar un post borra sus favoritos"]
    for i, note in enumerate(notes):
        c.text(980, 540 + i * 24, note, 14, INK, i < 3)
    return c


if __name__ == "__main__":
    screens = [("01-pagina-principal", home), ("02-registro", register), ("03-inicio-de-sesion", login),
               ("04-galeria", gallery), ("05-detalle-publicacion", detail), ("06-mi-perfil", profile),
               ("07-crear-publicacion", post_form), ("08-mis-publicaciones", my_posts),
               ("09-mis-favoritos", favorites)]
    pages = []
    for name, draw in screens:
        c = draw()
        c.save(OUT / "1-bocetos" / f"{name}.png")
        pages.append(c.img)
    pages[0].save(OUT / "1-bocetos" / "bocetos-completos.pdf", save_all=True,
                  append_images=pages[1:], resolution=150)
    navigation().save(OUT / "2-navegacion" / "mapa-de-navegacion.png")
    er_diagram().save(OUT / "4-base-de-datos" / "diagrama-entidad-relacion.png")
    print("Listo:", OUT)

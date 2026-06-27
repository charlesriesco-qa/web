# Hub "web" — portfolio + plantillas por rubro

Esto es el contenido que va dentro de la carpeta `public/` de tu app de
Wasmer Edge. **No es el proyecto Wasmer completo** — Wasmer necesita además
un `app.yaml`, un `wasmer.toml` y una carpeta `settings/` que se generan
solos con su propio comando, así que conviene que los cree la CLI de Wasmer
y no que yo los escriba a mano (son específicos de su plataforma y prefiero
no inventarte una sintaxis que después no levante el deploy).

## Paso a paso

1. Creá una carpeta vacía nueva y entrá:
   ```bash
   mkdir web && cd web
   ```

2. Generá el esqueleto de la app con la plantilla oficial de sitio estático:
   ```bash
   wasmer deploy --template=static-website
   ```
   Cuando te pregunte el nombre de la app, poné **`web`**. Esto va a crear
   `app.yaml`, `wasmer.toml`, `settings/` y una carpeta `public/` con un
   `index.html` de ejemplo — **y de paso ya la deja deployada** una primera
   vez (con el contenido de ejemplo, todavía no el tuyo).

3. Borrá el contenido de ejemplo y pegá el tuyo:
   ```bash
   rm -rf public
   ```
   Copiá esta carpeta `public/` (la que te dejé acá) en el lugar de esa,
   manteniendo el nombre `public`.

4. Redeployá:
   ```bash
   wasmer deploy
   ```

5. Tu hub va a quedar en algo como:
   ```
   https://web-tunombre.wasmer.app/              ← landing
   https://web-tunombre.wasmer.app/cafeteria/     ← plantilla de café
   ```

## Cada vez que armes una plantilla nueva (ej. restaurantes, panadería)

1. Construí la carpeta de la plantilla igual que la de `cafeteria/`
   (HTML/CSS/JS propios, autocontenidos).
2. Copiala dentro de `public/` con el nombre del rubro, ej. `public/restaurantes/`.
3. En `public/index.html`, copiá una `rubro-card` y sacale la clase
   `is-soon` (buscá el comentario `EDITAR` en la sección de rubros).
4. `wasmer deploy` de nuevo. Listo, ya está online.

## Casos reales

En `public/index.html`, sección "Casos reales", reemplazá los `href="#"`
por los dominios reales de Cecilia, Tudor 2001 y tu propio sitio cuando los
tengas confirmados — son links externos, no archivos que vivan dentro de
este proyecto.

## Dominio propio (más adelante)

Cuando quieras, le agregás un dominio o subdominio propio a esta app
específica desde el dashboard de Wasmer (pestaña *Domains* de la app
`web`) y apuntás el DNS desde Cloudflare, igual que ya hiciste con los
otros proyectos.

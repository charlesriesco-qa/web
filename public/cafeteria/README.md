# Plantilla "Gastronomía liviana" — Café / Cafetería

Plantilla maestra para pitchear a cafeterías y locales gastronómicos chicos.
Arquetipo: **Editorial Light Cream** (paleta crema/terracota, serif Fraunces +
sans Inter). Pensada para reskinear en 30–60 min por prospecto, no para
reconstruir desde cero cada vez.

No usa frameworks ni librerías externas (GSAP, etc.) — solo HTML, CSS y JS
vainilla, igual que tus otros proyectos. Cero dependencias externas en
runtime más que las fuentes de Google Fonts (vía `<link>`, no hace falta
descargar nada).

---

## Cómo reskinear para un cliente nuevo (checklist)

### 1. Paleta (2 minutos)
Abrí `styles.css`, sección **1. TOKENS** (arriba de todo). Cambiá estas
variables y todo el sitio se actualiza solo:

```css
--bg, --bg-2        /* fondo cálido — probá con tonos del rubro del cliente */
--accent            /* color de marca principal */
--accent-2          /* acento secundario, opcional */
```

Si el cliente ya tiene logo con colores definidos, usá esos. Si no, elegí algo
que combine con sus fotos reales.

### 2. Nombre y textos (10–15 minutos)
Buscá la palabra `EDITAR` en `index.html` (con Ctrl+F) — cada aparición marca
algo que tenés que cambiar: nombre del local, título, bajada, historia,
dirección, horarios, mail y WhatsApp, redes sociales.

**Recordá tu propio principio: nada de contenido inventado.** Los textos que
dejé (historia, testimonios, precios) son de ejemplo — quedan bien para
mostrar la plantilla armada, pero antes de mandarle el link a un prospecto
real reemplazalos por datos reales o quitalos.

### 3. Fotos (el paso que más tiempo lleva)
Cada lugar donde va una foto es un bloque `<div class="media">` con un ícono
y una etiqueta gris tipo "Foto: fachada del local". Es intencional — así
ves de un vistazo qué foto falta en cada sitio, en vez de fotos de stock
genéricas que después tenés que acordarte de reemplazar.

Para poner una foto real, **reemplazá todo el contenido del `<div class="media">`**
por una sola etiqueta `<img>`:

```html
<!-- Antes -->
<div class="media" data-slot="hero">
  <div class="media-icon">...</div>
  <span class="media-label">Foto hero: fachada...</span>
</div>

<!-- Después -->
<div class="media" data-slot="hero">
  <img src="assets/img/hero.webp" alt="Fachada de Café Aroma" loading="eager" fetchpriority="high">
</div>
```

El marcador desaparece solo (la regla CSS usa `:has(img)`) y los efectos de
hover/tilt ya están conectados al contenedor `.media`, así que no hay que
tocar nada más. Guardá las fotos convertidas a `.webp` en `assets/img/`
(creá la carpeta si no existe).

### 4. Mapa
En la sección de horarios hay un placeholder de mapa. Reemplazalo por un
iframe real de Google Maps con la dirección del cliente (Google Maps →
Compartir → Insertar un mapa → copiar el `<iframe>`).

### 5. Antes de mandar el link / subir al hosting
- Cambiá el `?v=20260625` en `index.html` (en `styles.css?v=` y `main.js?v=`)
  por la fecha del día — evita que el navegador muestre una versión vieja
  cacheada después de un cambio.
- Si vas a Wasmer Edge / Cloudflare como en tus otros proyectos, el flujo es
  el mismo que ya conocés.
- El archivo `.htaccess` solo aplica en hosts Apache/LiteSpeed (ej. Hostinger).
  En Wasmer Edge no hace nada — no pasa nada si lo dejás, simplemente se ignora.

---

## Qué efectos tiene (y por qué)

- **Cursor personalizado** (dos círculos) — solo en desktop con mouse.
- **Nav que se vuelve sólido al scrollear.**
- **Reveals al hacer scroll** con red de seguridad a los 6s (si JS falla o
  tarda, el contenido se muestra igual).
- **Tilt 3D sutil** en las tarjetas del menú al pasar el mouse.
- **Scramble de letras** en los títulos del menú al hacer hover.
- **Marquee infinito** con las categorías del local.
- **Galería con scroll horizontal** + flechas.
- **Testimonios rotativos** con puntos de navegación.
- **Gradiente animado** en la sección de contacto final.

Todo funciona sin JS (el contenido no depende de JS para aparecer) y
respeta `prefers-reduced-motion` solo en las animaciones que realmente
molestan (no en hovers ni fades).

---

## Ideas para variantes futuras

Esta es la variante **café/cafetería**. Si más adelante querés una para
otro rubro (panadería, vinería, peluquería, etc.), lo más rápido es:
1. Duplicar esta carpeta.
2. Ajustar paleta y tipografía si el rubro lo pide (ver
   `02-archetypes.md` del skill de sitios premium si querés otra estética).
3. Cambiar los textos de las secciones de menú/servicios.

Así, en vez de una plantilla por rubro construida de cero, vas armando una
pequeña biblioteca de puntos de partida.

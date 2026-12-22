# Tomø Medina · Portfolio

Sitio estático (HTML/CSS/JS puro una vez generado) con un panel privado para editar todo desde el navegador.

- **Sitio:** `index.html` generado por Eleventy → carpeta `_site/`.
- **Panel:** `/admin/` (Decap CMS). Editás textos, trabajos, marcas y posts; subís imágenes.
- **Publicación:** Netlify (gratis) con tu dominio propio. Al guardar en el panel, Netlify regenera y publica solo.
- **Formulario de contacto:** Netlify Forms → te llega al mail (sin servidor).

No tenés que tocar código para actualizar el contenido.

---

## 1. Probarlo en tu computadora (opcional)

Necesitás Node.js 18 o más (https://nodejs.org).

```bash
cd tomo-medina-portfolio
npm install
npm run dev
```

Abrí http://localhost:8080. El panel local no puede iniciar sesión con GitHub (necesita estar online), pero podés ver el sitio.

Para generar el sitio final:

```bash
npm run build
```

Queda en la carpeta `_site/`.

---

## 2. Publicarlo (una sola vez)

1. Creá una cuenta en **GitHub** (https://github.com).
2. Creá un repositorio **privado** llamado, por ejemplo, `portfolio`.
3. Subí esta carpeta entera a ese repo:

   ```bash
   cd tomo-medina-portfolio
   git init
   git add .
   git commit -m "Primer version del portfolio"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/portfolio.git
   git push -u origin main
   ```

4. Creá una cuenta en **Netlify** (https://netlify.com) → **Add new site → Import an existing project** → elegí GitHub y ese repo.
5. Configuración del deploy (ya viene en `netlify.toml`, pero verificá que esté así):

   - **Build command:** `npm run build`
   - **Publish directory:** `_site`

6. Hacé clic en **Deploy site**. Ya tenés la web online en un URL de Netlify.
7. Entrá a **Site configuration → Domain management → Custom domains** y agregá tu dominio propio. Netlify te indica los DNS a cargar en tu registrador (ej. Hostinger, Google Domains, etc.).

---

## 3. Activar el panel privado

El panel **no aparece en la web**: no hay link en el footer y la página tiene `noindex`. Queda en `/admin/` y además está protegido con **contraseña** (HTTP Basic Auth).

**Contraseña del panel:** el Basic-Auth por `_headers` (con la clave en la variable de entorno `ADMIN_BASIC_PASSWORD`, nunca en el repo) es **función Pro de Netlify en cuentas nuevas**; en el plan gratuito Netlify lo ignora. En Free, la protección efectiva es la segunda barrera: el **Login with GitHub** de Decap, que solo acepta cuentas con permiso de escritura en el repo. La URL `/admin/` no está enlazada desde la web y lleva `noindex`.

El estado actual ya quedó configurado así en Netlify (repo público `tomocontenidos-maker/portfolio`, sitio `tomomedina-portfolio`). Después:

1. Abrí `src/admin/config.yml` y reemplazá esta línea:

   ```yaml
   repo: TU-USUARIO/TU-REPO
   ```

   por tu usuario y repo reales, por ejemplo:

   ```yaml
   repo: tomomedina/portfolio
   ```

2. Subí ese cambio a GitHub (`git add . && git commit -m "Config panel" && git push`).
3. Entrá a `https://TU-DOMINIO.com/admin/`: primero el navegador te pide usuario/contraseña y después el **Login with GitHub**.

> El panel usa la app OAuth de Netlify por defecto, así que no tenés que registrar nada extra. La contraseña es la primera barrera; el login de GitHub es la segunda. Si más adelante querés tu propia app OAuth, agregá `app_id` dentro de `backend:` en `config.yml`.

---

## 4. Cómo actualizar la web sin tocar código

Dentro de `/admin/` vas a encontrar:

| Sección del panel | Qué cambia en la web |
| --- | --- |
| **Datos del sitio** | Nombre, mail, redes, URL de Substack, textos del inicio, **imagen de portada**, biografía, retrato, **Servicios**, **Manifiesto**, **Privacidad** y **vista previa al compartir**. |
| **Textos de la interfaz** | Menú, títulos de sección, filtros, etiquetas del case study, formulario, footer, ventana de trabajo, visor, gracias y 404. Todo el texto visible de la web. |
| **Trabajos** | Cada tarjeta del portfolio. Podés crear nuevos, elegir categoría (Branding / Fotografía / Video / Ilustración / Redes), subir portada, galería, link de video y **Brief / Proceso / Resultado / Créditos**. |
| **Marcas que confiaron en mí** | Los nombres/logos del carrusel animado del inicio. |
| **Últimos posts de Substack** | Las tres notas que se muestran en el bloque de Substack. |

**Cómo se muestra cada trabajo al tocarlo:**

- Si subiste **imagen de portada**, aparece primero y grande (la imagen principal).
- Las imágenes que agregues en **Galería de imágenes** aparecen debajo, en orden.
- Si el trabajo tiene **URL de video**, se muestra el video (YouTube/Vimeo se convierten en reproductor) y no la portada: el medio va solo.
- Si es una ilustración o una sola imagen, aparece solo esa imagen.
- **Doble clic** en cualquier imagen del modal la abre a pantalla completa. Ahí podés recorrer todas con las flechas ‹ ›, con las teclas ← → o deslizando en el celular. El contador muestra `2 / 5`. Se cierra con la ✕, `Esc` o tocando fuera, y volvés al modal sin perder el trabajo.
- Al pasar de una imagen a otra hay una transición con fundido, desplazamiento lateral y desenfoque (`0.48 s`). Se respeta la preferencia de "reducir movimiento" del sistema.
- Si completaste **Brief / Proceso / Resultado / Créditos**, aparecen arriba de las imágenes como un case study.
- El panel se cierra con la ✕, con `Esc` o tocando fuera. El foco queda atrapado adentro mientras está abierto.
- Hay una categoría **Ilustración** además de Branding, Fotografía, Video y Redes.

**Para agregar un trabajo nuevo:**

1. Panel → **Trabajos** → **New work**.
2. Completás título, categoría, cliente, año y descripción.
3. En **Imagen de portada** subís la imagen (o dejás el placeholder).
4. Si es un video, pegás el link de YouTube/Vimeo: se convierte en reproductor automáticamente.
5. En **Orden**, poné un número más alto para que aparezca primero (ej. 100).
6. Clic en **Publish now**.

> Los textos con formato aceptan markdown: en **Titular Portfolio** podés escribir `Trabajos *seleccionados*` y la palabra entre asteriscos se muestra en cursiva. Lo mismo sirve para la biografía.

Al publicar, Decap hace un commit a GitHub, Netlify detecta el cambio, corre `npm run build` y actualiza la web en ~1 minuto. Si algo sale mal,podés volver a una versión anterior desde el historial de GitHub: por eso no se desarma.

**Las imágenes** se suben a `src/assets/uploads/` dentro del repo y se sirven desde `/assets/uploads/`.

El sitio también trae una página **404** propia y una página de **Privacidad** (`/privacidad/`), con todos sus textos editables desde el panel. El link a Privacidad está siempre en el footer.

---

## 5. Formulario de contacto → tu mail

El formulario usa **Netlify Forms**. Después del primer deploy:

1. En Netlify entrá a **Forms** → vas a ver `contacto`.
2. **Forms → Settings → Notifications** → agregá una notificación por email a tu casilla.
3. (Opcional) Activá el filtro de spam que trae Netlify por defecto.

El formulario ya incluye honeypot anti-spam y el action `/gracias/`.

---

## 6. Datos que hoy son placeholders

Reemplazalos desde el panel o en `src/_data/settings.json`:

- **Mail:** `hola@tomomedina.com`
- **Substack:** `https://tomomedina.substack.com/`
- **Redes:** por ahora solo Instagram (`@tomomedina`). Cargá YouTube, Vimeo, Threads, LinkedIn y tu Spotify/LU5HTG en el panel; solo aparecen las que completen.
- **Portada del inicio:** `src/assets/img/portada.png` es un placeholder. Cambiala desde **Datos del sitio → Inicio → Imagen de portada**. En la misma sección elegís el **velo** (`claro` u `oscuro`) y su **intensidad** (0.5 a 1): es la capa que va entre la foto y el texto, así el título se lee siempre, sea cual sea la imagen que subas.
- **Imagen al compartir:** `src/assets/img/og-portada.png` (1200×630). Cambiala en **Datos del sitio → Vista previa al compartir**. Al publicar en Netlify la URL absoluta se arma sola con tu dominio, así que no tenés que configurar nada.
- **Marcas del carrusel:** los PNG de `src/assets/img/logos/` son ejemplos. En **Marcas que confiaron en mí** podés subir el logo PNG real de cada una. Si falta un logo, se muestra un placeholder.
- **Trabajos y posts:** son ejemplos con imágenes placeholders de `src/assets/img/`. Reemplazalos o borrá los que no quieras.

---

## 7. Ajustes visuales (solo si querés cambiar el diseño)

Los colores y tipografías están al principio de `src/assets/css/style.css` en `:root`:

```css
--paper: #f4ecd9;   /* fondo crema */
--ink: #191a17;     /* texto negro tinta */
--accent: #a6402b;  /* terracota */
--olive: #6b6a4a;
```

Las fuentes se cargan desde Google Fonts en `src/_includes/base.njk` (DM Serif Display + Cormorant Garamond + Space Mono).

---

## Estructura

```
tomo-medina-portfolio/
├── eleventy.config.js      # colecciones y filtros
├── netlify.toml            # build, publish y headers
├── package.json
├── src/
│   ├── _data/settings.json # textos, contacto, redes (editable en el panel)
│   ├── _includes/          # base, header, footer
│   ├── admin/              # Decap CMS (index.html + config.yml)
│   ├── assets/
│   │   ├── css/style.css
│   │   ├── js/main.js
│   │   ├── img/            # placeholders
│   │   └── uploads/        # imágenes que subás por el panel
│   ├── content/
│   │   ├── works/          # trabajos del portfolio
│   │   ├── brands/         # carrusel de marcas
│   │   └── posts/          # posts de Substack
│   ├── index.njk           # toda la página (una sola página con anclas)
│   └── gracias.njk         # confirmación del formulario
└── README.md
```


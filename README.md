# Lista de precios · CarWash

Página estática de una sola pantalla con la lista de precios interactiva:
selector de tamaño de vehículo, comparador de paquetes, servicios adicionales,
cotizador que suma el total en vivo y agenda de cita que se envía por WhatsApp.
Modo claro/oscuro con memoria.

Sin frameworks, sin dependencias, sin paso de compilación.

## Ver la página

Doble clic en `index.html`. También funciona servida por HTTP:

```
npx serve .
```

## Cambiar precios o servicios

**Todo se edita en un solo archivo: [`js/services.js`](js/services.js).**
No hace falta tocar el HTML ni el CSS.

| Qué quieres cambiar | Dónde |
|---|---|
| Nombre del negocio, moneda, nota legal | `NEGOCIO` |
| **Número de WhatsApp** que recibe las citas | `NEGOCIO.whatsapp` |
| Horario de atención y días cerrados | `HORARIO` |
| Tamaños de vehículo y sus ejemplos | `TAMANOS` |
| Lista de características que se comparan | `CARACTERISTICAS` |
| Paquetes, qué incluye cada uno y sus precios | `PAQUETES` |
| Servicios adicionales y sus precios | `EXTRAS` |

Reglas al editar:

- Los `id` de `TAMANOS` son las llaves de cada objeto `precios`. Si agregas un
  tamaño nuevo, agrégalo también a **todos** los `precios`.
- En `PAQUETES`, el arreglo `incluye` usa los `id` de `CARACTERISTICAS`. Lo que
  no aparece ahí se dibuja tachado con ✕ en la tarjeta.
- Solo un paquete debería llevar `destacado: true` (es el que muestra el sello
  "Más popular").
- Para agregar un servicio adicional basta con añadir un objeto más a `EXTRAS`;
  aparece solo en la página y en la tabla.

Los `TODO:` dentro de `services.js` marcan lo que conviene personalizar
(nombre del negocio, número de WhatsApp y los ejemplos de cada tamaño).

## Agenda y envío por WhatsApp

El cliente elige fecha y hora en el paso 4 y el botón verde abre WhatsApp con
el resumen ya escrito. No hay servidor: es un enlace `wa.me`.

- **Número:** ponlo en `NEGOCIO.whatsapp` con cualquier formato
  (`55 1234 5678`, `+52 55 1234 5678`); se limpia solo. Mientras diga
  `PENDIENTE`, el botón queda deshabilitado con un aviso.
  Si los mensajes no llegan, cambia `NEGOCIO.paisLada` de `"52"` a `"521"`.
- **Horario:** `HORARIO.dias` va de `0` (domingo) a `6` (sábado). Pon `null`
  en un día para cerrarlo; el sitio rechazará esa fecha con un aviso.
- `diasMaximosAdelanto` limita qué tan lejos se puede agendar (30 días).
- `anticipacionMinimaMinutos` impide que agenden para dentro de un rato (60 min).

Validaciones incluidas: fechas pasadas, fechas demasiado lejanas, días cerrados,
horas fuera del horario y citas de hoy con muy poca anticipación.

## Estructura

```
index.html        estructura de la página
css/styles.css    tema claro/oscuro (variables CSS), layout y componentes
js/services.js    DATOS: lo único que se edita normalmente
js/app.js         render, cotizador y toggle de tema
.nojekyll         evita que GitHub Pages procese la carpeta con Jekyll
```

## Publicar en GitHub Pages

1. Crea un repositorio vacío en github.com (público, sin README).
2. Desde esta carpeta:

   ```
   git init -b main
   git add .
   git commit -m "Listado de precios interactivo"
   git remote add origin https://github.com/USUARIO/REPO.git
   git push -u origin main
   ```

3. En el repo: **Settings → Pages → Source: Deploy from a branch →
   Branch: `main` / `/ (root)` → Save**.
4. En ~1 minuto queda en `https://USUARIO.github.io/REPO/`.

Para publicar cambios después:

```
git add .
git commit -m "Actualizo precios"
git push
```

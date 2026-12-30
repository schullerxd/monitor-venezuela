# Monitor Venezuela

Panel informativo sobre la situación de Venezuela: política, deuda, mercados de predicción y relación con Estados Unidos. Sitio estático (Next.js, TypeScript, Tailwind CSS, Recharts) alojado en GitHub Pages.

## Publicarlo

1. En GitHub, abre **Settings → Pages** y elige **GitHub Actions** en *Source*. Solo hace falta una vez.
2. Haz push a `main`, o lanza el workflow a mano desde **Actions → Actualizar datos y desplegar → Run workflow**.

La ruta base (`/nombre-del-repo`) se detecta sola. Con una cuenta gratuita, GitHub Pages requiere que el repositorio sea público.

## Qué se actualiza solo y qué no

| Archivo en `src/data/` | Actualización |
| --- | --- |
| `polymarket.json` | Automática, cada 6 horas y en cada push |
| `politics.json`, `debt.json`, `us-relations.json`, `world.json` | Diaria, con una tarea programada de Claude que publica sin revisión; también a mano |

Si Polymarket falla, se conserva el JSON anterior y el despliegue continúa. La web muestra un aviso cuando esos datos superan las 24 horas.

La tarea diaria sigue las reglas de [ACTUALIZACION.md](ACTUALIZACION.md): cámbialas ahí. Para deshacer una actualización, revierte su commit (`datos: …`) en `main`. `npm test` comprueba los datos antes de cada despliegue; si algo está mal formado, sigue en línea la versión anterior.

Al editar un JSON, cada elemento debe llevar `sources` (nombre, URL y tipo) y `updatedAt`. Si faltan, la compilación falla.

### Fotos

Un evento de las líneas de tiempo puede llevar una foto en el campo opcional `image`; el archivo va en `public/fotos/`. Usa solo imágenes de licencia libre, con autor, licencia y enlace al original, y marca `archive: true` si no es una foto del hecho. Si falta un dato del crédito, la compilación falla.

Las fotos actuales proceden de Wikimedia Commons y se redujeron a 960 px. Cada una conserva su licencia original.

### Globo

`world.json` guarda una acción por país, identificado por su código ISO numérico (`names` traduce el código a nombre). Criterio: acciones de los últimos 3 meses; se prefieren las dirigidas a otro país y, entre ellas, el uso de la fuerza sobre la presión militar, económica o diplomática. A igual gravedad, la más reciente. `attributed: false` indica que no está confirmado quién lo hizo: el globo resalta el país de la noticia sin líneas hacia los afectados. En `beneficiaries`, `inferred: true` marca lo que es deducción propia y no afirma una fuente.

El mapa procede de Natural Earth (dominio público) a través de `world-atlas`.

GitHub puede retrasar los trabajos programados en horas de mucha carga.

## Desarrollo

```bash
npm ci
npm run dev         # http://localhost:3000
npm run fetch-data  # actualiza polymarket.json
npm test            # pruebas del script y comprobación de los datos
npm run build       # genera out/
```

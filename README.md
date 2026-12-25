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
| `politics.json`, `debt.json`, `us-relations.json` | Manual |

Si Polymarket falla, se conserva el JSON anterior y el despliegue continúa. La web muestra un aviso cuando esos datos superan las 24 horas.

Al editar un JSON, cada elemento debe llevar `sources` (nombre, URL y tipo) y `updatedAt`. Si faltan, la compilación falla.

### Fotos

Un evento de las líneas de tiempo puede llevar una foto en el campo opcional `image`; el archivo va en `public/fotos/`. Usa solo imágenes de licencia libre, con autor, licencia y enlace al original, y marca `archive: true` si no es una foto del hecho. Si falta un dato del crédito, la compilación falla.

Las fotos actuales proceden de Wikimedia Commons y se redujeron a 960 px. Cada una conserva su licencia original.

GitHub puede retrasar los trabajos programados en horas de mucha carga.

## Desarrollo

```bash
npm ci
npm run dev         # http://localhost:3000
npm run fetch-data  # actualiza polymarket.json
npm test            # pruebas del script de datos
npm run build       # genera out/
```

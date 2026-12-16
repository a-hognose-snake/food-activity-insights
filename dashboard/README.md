# Food & Activity Insights — Dashboard

Frontend estático de la Entrega 3, construido con React, TypeScript, Vite y Recharts.

## Vistas

- **Usuario:** resumen personal con perfil, fechas, seis indicadores, comparación con período anterior, evolución, macronutrientes y cobertura.
- **Administrador:** volumen histórico, retención, duplicados, cobertura por fuente, controles de ingesta y trazabilidad.
- Los roles son demostrativos. La selección en el navegador no implementa autenticación ni autorización.

## Datos

La aplicación consume únicamente archivos agregados y seudonimizados desde `public/data/`. Se generan desde Gold con:

```bash
cd ..
uv run python entregas/E3/src/export_dashboard.py --allow-public-export
```

No se publican AuthorId original, Silver ni archivos de mediciones originales.

## Desarrollo

```bash
npm ci
npm run dev
npm run lint
npm run build
```

La base `/food-activity-insights/` y HashRouter permiten desplegar el sitio en GitHub Pages. El workflow de `.github/workflows/deploy-dashboard.yml` ejecuta build y publicación.

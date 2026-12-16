# Registro de decisiones - Food & Activity Insights

**Curso:** INF3862 · Plataformas Big Data para Data Science  
**Última actualización:** 16 de diciembre de 2026

**Etapa actual:** E3 - Producto analítico y arquitectura final

## 1. Propósito

Registrar las principales decisiones del proyecto, las alternativas consideradas
y sus justificaciones durante E1, E2 y E3.

### Estados

- **Adoptada:** incorporada al diseño.
- **Validada:** respaldada por evidencia experimental.
- **Revisada:** modificada o complementada durante otra entrega.
- **Por validar:** requiere implementación o evidencia adicional.

## 2. Registro de decisiones

### E1 — Diseño de datos

| ID  | Fecha      | Decisión                                  | Alternativa                                 | Justificación                                                            | Estado                   |
| --- | ---------- | ----------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------ | ------------------------ |
| D01 | 2026-11-16 | Dashboard descriptivo.                    | Modelo predictivo.                          | Permite analizar actividad física y recetas con los datos disponibles.   | Adoptada                 |
| D02 | 2026-11-16 | Métricas descriptivas, no clínicas.       | Balance energético como indicador de salud. | Los datos son estimados y pueden tener cobertura parcial.                | Adoptada                 |
| D03 | 2026-11-16 | Modelo OLTP relacional.                   | Base documental.                            | Facilita la integridad referencial y las transacciones.                  | Adoptada                 |
| D04 | 2026-11-16 | Conservar originales en JSONL comprimido. | Guardar solo datos transformados.           | Facilita la auditoría y el reprocesamiento.                              | Adoptada                 |
| D05 | 2026-11-16 | Separar hechos de actividad y comidas.    | Una tabla de hechos única.                  | Evita duplicaciones entre distintas granularidades.                      | Revisada                 |
| D06 | 2026-11-16 | Almacenamiento analítico en Parquet.      | CSV.                                        | Favorece la compresión y las consultas analíticas.                       | Validada                 |
| D07 | 2026-11-16 | Procesamiento local.                      | Hadoop o Spark.                             | Evita incorporar infraestructura distribuida sin evidencia de necesidad. | Validada para la muestra |
| D08 | 2026-11-16 | Actualización batch diaria.               | Streaming.                                  | El caso de uso no requiere resultados en tiempo real.                    | Por validar              |

### E2 — Ingesta y procesamiento

| ID  | Fecha      | Decisión                                           | Alternativa                             | Justificación                                                               | Estado      |
| --- | ---------- | -------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------- | ----------- |
| D09 | 2026-12-03 | Estrategia principalmente ELT.                     | ETL.                                    | Conserva los originales y permite transformar mediante SQL.                 | Adoptada    |
| D10 | 2026-12-03 | Utilizar DuckDB.                                   | pandas o PySpark.                       | Permite procesamiento analítico local mediante SQL.                         | Validada    |
| D11 | 2026-12-03 | Capas Bronze, Silver y Gold.                       | Capa única.                             | Separa datos originales, limpios y analíticos.                              | Adoptada    |
| D12 | 2026-12-03 | Muestra de 14 días de recepción.                   | Dataset completo o muestra aleatoria.   | Permite trabajar con 3.175.159 mediciones y conservar continuidad temporal. | Validada    |
| D13 | 2026-12-03 | Selección programática de la muestra.              | Selección manual.                       | Facilita la reproducibilidad.                                               | Adoptada    |
| D14 | 2026-12-03 | Normalizar los esquemas de los wearables.          | Mantener esquemas separados.            | Se detectaron 384.764 mediciones con esquema alternativo.                   | Validada    |
| D15 | 2026-12-03 | Deduplicar por dispositivo y timestamp.            | Conservar duplicados.                   | Se identificaron 62.782 duplicados excedentes.                              | Adoptada    |
| D16 | 2026-12-03 | Conservar frecuencia cardíaca faltante como nulo.  | Eliminar o imputar registros.           | Se detectaron 72.680 valores faltantes.                                     | Validada    |
| D17 | 2026-12-03 | Validar rangos y claves referenciales.             | Procesar sin validaciones.              | Se detectaron dos mediciones fuera de rango y 48 comidas sin receta válida. | Validada    |
| D18 | 2026-12-03 | Normalizar timestamps y obtener fecha local.       | Mantener formatos originales.           | Los dispositivos utilizan formatos temporales diferentes.                   | Validada    |
| D19 | 2026-12-03 | Conservar mediciones tardías.                      | Descartarlas.                           | Se identificaron 60.050 sincronizaciones tardías.                           | Validada    |
| D20 | 2026-12-03 | Parquet con compresión ZSTD.                       | CSV.                                    | El tamaño disminuyó de 1.089,25 MB a 15,87 MB.                              | Validada    |
| D21 | 2026-12-03 | Particionar por fecha local.                       | Parquet sin particionar.                | El filtro temporal pasó de 0,0306 s a 0,0042 s.                             | Validada    |
| D22 | 2026-12-03 | Agregar las fuentes antes de integrarlas.          | Join directo entre eventos.             | Evita duplicaciones de métricas a nivel usuario-día.                        | Adoptada    |
| D23 | 2026-12-03 | Reprocesar fechas afectadas por registros tardíos. | Procesar únicamente nuevas recepciones. | Permite actualizar indicadores históricos.                                  | Por validar |
| D24 | 2026-12-03 | Reemplazar particiones de forma controlada.        | Agregar archivos en cada ejecución.     | Busca garantizar la idempotencia del pipeline.                              | Por validar |

### E3 — Producto analítico y arquitectura final

| ID  | Fecha      | Decisión | Alternativa | Justificación | Estado |
| --- | ---------- | -------- | ----------- | ------------- | ------ |
| D25 | 2026-12-16 | Mantener un dashboard descriptivo, sin ML artificial. | Entrenar un modelo predictivo de baja evidencia. | El enunciado permite dashboard con indicadores y el caso no busca diagnóstico o pronóstico clínico. | Validada |
| D26 | 2026-12-16 | Reducir el producto a una vista de usuario y una de administrador. | Implementar todas las vistas propuestas en E1. | Dos vistas completas son más coherentes y evaluables que múltiples rutas con placeholders. | Adoptada |
| D27 | 2026-12-16 | Usar JSON agregado como capa serving. | API/warehouse administrado o Parquet en navegador. | El volumen es pequeño, los patrones de acceso son fijos y GitHub Pages no tiene backend. | Validada |
| D28 | 2026-12-16 | Seudonimizar usuarios en la publicación. | Publicar AuthorId. | El dashboard sólo necesita identificar perfiles de forma local; se reduce exposición innecesaria. | Adoptada |
| D29 | 2026-12-16 | Comparar cada período con un período anterior de igual duración. | Promedio global o balance energético. | Produce un baseline descriptivo reproducible sin interpretar causalidad ni sumar fuentes superpuestas. | Adoptada |
| D30 | 2026-12-16 | Features con ventana de 7 días anteriores mediante `shift(1)`. | Rolling que incluye el día actual. | Evita fuga al asegurar que el valor objetivo no esté disponible al momento de calcular la feature. | Validada |
| D31 | 2026-12-16 | Separar temporalmente train/evaluación dentro de la ventana con pasos. | Split aleatorio. | El producto utiliza secuencias históricas y el split aleatorio mezclaría pasado y futuro. | Validada |
| D32 | 2026-12-16 | Publicar React mediante GitHub Pages y GitHub Actions. | Hosting con backend o plataforma BI. | Minimiza costo y operación para un sitio estático versionado. | Adoptada |
| D33 | 2026-12-16 | Simular roles únicamente en frontend. | Implementar autenticación y autorización. | GitHub Pages no entrega un backend privado; la entrega no maneja credenciales ni datos personales reales. | Adoptada |
| D34 | 2026-12-16 | No incorporar Spark, Airflow, Superset o un warehouse administrado todavía. | Infraestructura productiva completa. | La evidencia E2 muestra que DuckDB local basta y las piezas adicionales sumarían operación sin necesidad actual. | Validada |

## 3. Revisión de decisiones de E1

| ID  | Revisión durante E2                                                    |
| --- | ---------------------------------------------------------------------- |
| D01 | Se mantiene el dashboard descriptivo como producto final.              |
| D02 | Se mantienen las limitaciones nutricionales y de cobertura.            |
| D03 | Se conserva el modelo OLTP como diseño conceptual.                     |
| D04 | Se mantienen los archivos originales para reprocesamiento.             |
| D05 | Se incorpora una estructura integrada a nivel usuario-día.             |
| D06 | Los experimentos respaldan el uso de Parquet.                          |
| D07 | DuckDB permite procesar localmente la muestra seleccionada.            |
| D08 | Se mantiene la propuesta batch diaria, considerando registros tardíos. |

## 4. Validaciones pendientes

- Consolidar `fact_comidas` y `dim_receta`.
- Validar las unidades de pasos, calorías y porciones.
- Definir la estrategia de actualización incremental.

## 5. Resultado de E3

- Dashboard descriptivo con vistas de usuario y administrador.
- Dataset de modelamiento usuario-día con diez variables y ventana de siete días.
- Baseline temporal con separación train/evaluación y hash del dataset.
- Arquitectura estática concreta para GitHub Pages, con límites operativos explícitos.
- Plan de actualización batch, reproceso, trazabilidad, monitoreo, accesos y gobierno.

## 6. Historial de cambios

| Fecha      | Entrega | Cambio                                                        |
| ---------- | ------- | ------------------------------------------------------------- |
| 2026-11-16 | E1      | Registro inicial de decisiones D01–D08.                       |
| 2026-12-03 | E2      | Revisión de decisiones anteriores e incorporación de D09–D24. |
| 2026-12-16 | E3      | Dataset temporal, serving seudonimizado y dashboard simplificado. |

## 7. Documentos relacionados

- [README](README.md)
- [Informe E1](entregas/E1/informe.pdf)
- [Informe E2](entregas/E2/informe.pdf)
- [Notebook E2](entregas/E2/src/pipeline.ipynb)
- [Notebook E3](entregas/E3/src/pipeline_e3.ipynb)
- [Dashboard](dashboard/)
- [Exportador de serving](entregas/E3/src/export_dashboard.py)

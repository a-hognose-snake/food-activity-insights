# INF3862 - Food & Activity Insights

Proyecto individual del curso **Plataformas Big Data para Data Science**,
Pontificia Universidad Católica de Chile (2026).

## Caso de uso

**Food & Activity Insights** es una propuesta de plataforma de datos orientada a
analizar la relación entre la actividad física registrada por dispositivos
wearable y las características nutricionales estimadas de las recetas de
Food.com que los usuarios declaran haber preparado.

El producto final contempla un dashboard que permita visualizar tendencias de
actividad física, hábitos alimenticios y métricas agregadas por usuario y
período.

**Alcance:** herramienta de análisis exploratorio, no destinada a
recomendaciones médicas ni evaluaciones clínicas.

## Entregas

| Entrega | Descripción                                                                    | Estado     |
| ------- | ------------------------------------------------------------------------------ | ---------- |
| **E1**  | Diseño de datos, fuentes, modelos OLTP/OLAP, consultas y arquitectura inicial. | Completada |
| **E2**  | Ingesta, procesamiento, calidad de datos y pipeline reproducible.              | Completada |
| **E3**  | Producto analítico final, arquitectura y operación.                            | Completada |

### Entrega 1 — Diseño de datos

- [Ver informe E1](entregas/E1/informe.pdf)

El informe contiene tres páginas de desarrollo y siete páginas de anexos,
incluyendo los modelos de datos, las consultas transaccionales y analíticas, y
la arquitectura conceptual propuesta.

### Entrega 2 — Ingesta y procesamiento

- [Ver informe E2](entregas/E2/informe.pdf)
- [Ver notebook del pipeline](entregas/E2/src/pipeline.ipynb)
- [Ver registro de decisiones](decisiones.md)

La segunda entrega desarrolla un pipeline de datos sobre fuentes reales,
implementando las etapas de ingesta, normalización, validación, persistencia y
procesamiento analítico.

Se utiliza una arquitectura por capas Bronze, Silver y Gold, con procesamiento
local mediante DuckDB y Python, y almacenamiento analítico en formato Parquet.

Adicionalmente, se evalúa el rendimiento de distintos formatos de almacenamiento
y estrategias de particionamiento, junto con un análisis de escalabilidad para
determinar la eventual necesidad de procesamiento distribuido.

### Entrega 3 — Producto analítico y arquitectura final

- [Ver Producto analítico final](https://a-hognose-snake.github.io/food-activity-insights/#/login)
- [Ver informe E3](entregas/E3/informe.pdf)
- [Ver notebook E3](entregas/E3/src/pipeline_e3.ipynb)
- [Ver script de tabla de modelamiento](entregas/E3/src/build_modeling_dataset.py)
- [Ver script de exportación del dashboard](entregas/E3/src/export_dashboard.py)
- [Ver anexos E3](entregas/E3/anexos/)

E3 conserva el objetivo descriptivo. La tabla de modelamiento tiene una fila por
usuario-día, diez features, una ventana temporal de siete días que excluye el día
actual y una separación cronológica. El baseline es el promedio histórico de pasos
por usuario calculado sólo con el período de entrenamiento.

El producto web se limita a dos vistas completas: resumen personal y resumen global
de administrador. React consume JSON agregado y seudonimizado; no publica Gold
completo, Silver ni mediciones originales. El cambio entre roles es una simulación
académica, no autenticación ni autorización.

## Datos del proyecto

Los datasets utilizados corresponden a Food.com y a datos sintéticos de
dispositivos wearable proporcionados por el equipo docente.

### Estructura local

```text
datos_proyecto_INF3862/
├── foodcom/
│   ├── recipes.parquet
│   └── reviews.parquet
└── wearable/
    ├── LEEME.md
    ├── dispositivos.csv
    ├── comidas.csv
    ├── sesiones.jsonl
    └── mediciones/
        └── AAAA-MM-DD/
            └── HH.jsonl.gz
```

### Fuentes de información

| Fuente       | Formato  |      Registros | Tamaño aproximado |
| ------------ | -------- | -------------: | ----------------: |
| Recetas      | Parquet  |        522.517 |         178,72 MB |
| Reseñas      | Parquet  |      1.401.982 |         173,76 MB |
| Dispositivos | CSV      |            315 |           0,02 MB |
| Mediciones   | JSONL.gz |     15.540.132 |         115,50 MB |
| Sesiones     | JSONL    |          4.840 |           0,78 MB |
| Comidas      | CSV      |         22.106 |           1,01 MB |
| **Total**    |          | **17.491.892** |     **469,79 MB** |

Los volúmenes corresponden al perfilamiento realizado durante E2 sobre los
archivos originales. Los tamaños de las mediciones corresponden a su
representación comprimida.

Las fuentes wearable se relacionan con Food.com mediante `AuthorId` y
`RecipeId`, según corresponda.

La fuente de reseñas se incluye en el perfilamiento general, aunque no
constituye una fuente principal para el caso de uso analítico actual.

### Selección de la muestra

Para la implementación del pipeline se selecciona una muestra temporal de 14
días consecutivos de recepción de mediciones wearable.

| Indicador                            |      Valor |
| ------------------------------------ | ---------: |
| Días de recepción seleccionados      |         14 |
| Archivos de mediciones seleccionados |        331 |
| Mediciones originales disponibles    | 15.540.132 |
| Mediciones de la muestra             |  3.175.159 |
| Proporción del volumen original      |     20,43% |
| Mediciones aceptadas en Silver       |  3.112.377 |
| Retención de registros               |     98,02% |

La selección se realiza programáticamente a partir de la primera fecha de
recepción disponible, permitiendo reproducir la muestra sin seleccionar archivos
manualmente.

Las demás fuentes se utilizan como soporte para la integración y validación de
las mediciones, considerando sus respectivas coberturas temporales.

### Disponibilidad de los datasets

Los archivos de datos deben ubicarse localmente en `datos_proyecto_INF3862/`.

Los datasets originales y los archivos generados por el procesamiento deben
excluirse del repositorio público mediante `.gitignore`.

Por lo tanto, los datasets **no se distribuyen directamente en GitHub**.

Fuente original:

[Food.com Recipes and Reviews — Kaggle](https://www.kaggle.com/datasets/irkaal/foodcom-recipes-and-reviews),
licencia CC0.

Los datos sintéticos wearable se encuentran disponibles en Canvas del curso.

## Arquitectura del pipeline

Se adopta una estrategia de procesamiento principalmente **ELT** (Extract, Load,
Transform), conservando los archivos originales y realizando las
transformaciones mediante un motor analítico local.

```mermaid
flowchart TD
    A[Food.com] --> C[Bronze]
    B[Wearables y aplicación] --> C

    C --> D[Ingesta con DuckDB]
    D --> E[Normalización de esquemas]
    E --> F[Reglas de calidad]

    F --> G[Registros rechazados y auditoría]
    F --> H[Silver - Parquet]

    H --> I[Integración y agregación]
    I --> J[Gold - Hechos y dimensiones]

    J --> K[Consultas analíticas]
    J --> L[Dashboard - E3]

    H --> M[Evaluación de rendimiento]
    M --> N[Análisis de escalabilidad]
```

### Capas de almacenamiento

| Capa       | Propósito                                                         | Formato                      | Consumidor                  |
| ---------- | ----------------------------------------------------------------- | ---------------------------- | --------------------------- |
| **Bronze** | Conservación de datos originales y trazabilidad.                  | CSV, JSONL.gz y Parquet.     | Pipeline de ingesta.        |
| **Silver** | Normalización, deduplicación y validación de datos.               | Parquet con compresión ZSTD. | Procesamiento analítico.    |
| **Gold**   | Integración, agregación y construcción de estructuras analíticas. | Parquet.                     | Consultas OLAP y dashboard. |

La arquitectura considera una actualización analítica diaria mediante
procesamiento batch.

Para la operación futura se propone incorporar mecanismos de reintento,
reprocesamiento de fechas afectadas e idempotencia en la publicación de
particiones.

Estos mecanismos corresponden a decisiones de diseño cuya validación operacional
deberá completarse durante la evolución del pipeline.

## Tecnologías utilizadas

| Tecnología       | Propósito                                                          |
| ---------------- | ------------------------------------------------------------------ |
| Python           | Implementación y coordinación del pipeline.                        |
| DuckDB           | Ingesta, transformación y consultas analíticas mediante SQL.       |
| pandas           | Perfilamiento, análisis exploratorio y presentación de resultados. |
| Apache Parquet   | Almacenamiento columnar de datos procesados.                       |
| ZSTD             | Compresión de archivos Parquet.                                    |
| Jupyter Notebook | Desarrollo y documentación reproducible.                           |
| Matplotlib       | Visualización de resultados experimentales.                        |
| uv               | Gestión del entorno y dependencias del proyecto.                   |
| Git / GitHub     | Control de versiones y publicación de entregables.                 |
| LaTeX            | Elaboración de informes académicos.                                |

La utilización de Spark se evalúa conceptualmente en E2 como alternativa para
escenarios de mayor escala, sin requerir su implementación en el pipeline local
actual.

## Calidad de datos

El pipeline contempla ocho reglas explícitas de calidad orientadas a resolver
los principales problemas identificados durante la ingesta.

| Regla | Problema                                 | Tratamiento                                    |
| ----- | ---------------------------------------- | ---------------------------------------------- |
| R01   | Campos distintos entre modelos de reloj. | Normalizar nombres al esquema común.           |
| R02   | Mediciones duplicadas.                   | Deduplicar mediante una clave de negocio.      |
| R03   | Frecuencia cardíaca faltante.            | Conservar como nulo y registrar el problema.   |
| R04   | Mediciones fuera de rangos válidos.      | Identificar y tratar los valores inválidos.    |
| R05   | Dispositivos sin vinculación válida.     | Identificar registros sin correspondencia.     |
| R06   | Comidas sin receta asociada.             | Detectar inconsistencias referenciales.        |
| R07   | Sincronizaciones tardías.                | Calcular latencia y conservar trazabilidad.    |
| R08   | Tipos y fechas inconsistentes.           | Normalizar tipos, timestamps y zonas horarias. |

### Resultados de calidad

| Indicador                                   | Registros afectados |
| ------------------------------------------- | ------------------: |
| Mediciones con esquema alternativo          |             384.764 |
| Mediciones duplicadas excedentes            |              62.782 |
| Mediciones con frecuencia cardíaca faltante |              72.680 |
| Mediciones fuera de rango                   |                   2 |
| Mediciones sin vinculación válida           |                   0 |
| Comidas sin receta válida                   |                  48 |
| Sincronizaciones tardías                    |              60.050 |

Los registros afectados por distintas reglas no necesariamente son excluyentes.
Una misma observación puede presentar más de un problema de calidad.

No todas las incidencias implican eliminar registros. Dependiendo de su
naturaleza, se aplican tratamientos de normalización, conservación de valores
nulos, deduplicación o identificación de inconsistencias.

## Modelo analítico

El modelo analítico mantiene como referencia el diseño dimensional propuesto en
E1.

La granularidad principal corresponde al nivel **usuario-día local**,
permitiendo integrar indicadores de actividad física, sesiones deportivas y
recetas preparadas.

| Estructura              | Granularidad         | Estado                                                                    |
| ----------------------- | -------------------- | ------------------------------------------------------------------------- |
| `fact_actividad_diaria` | Usuario y día local. | Implementada y ampliada.                                                  |
| `dim_usuario`           | Usuario.             | Implementada.                                                             |
| `dim_fecha`             | Fecha.               | Implementada.                                                             |
| `fact_comidas`          | Evento de comida.    | Propuesta en E1, existe en Silver.                                        |
| `dim_receta`            | Receta.              | Disponible como fuente procesada, existe en silver. |

Las fuentes de actividad física y comidas se agregan antes de su integración
para evitar la multiplicación de registros y el doble conteo de métricas.

La tabla analítica diaria incorpora información de:

- Pasos registrados.
- Calorías estimadas de actividad física.
- Frecuencia cardíaca.
- Cantidad de mediciones.
- Sesiones deportivas.
- Minutos de actividad.
- Comidas registradas.
- Porciones y características nutricionales estimadas.

La interpretación de estas variables considera la cobertura de las fuentes y las
limitaciones de sus unidades de medida.

## Consultas analíticas

El pipeline desarrolla consultas orientadas al objetivo descriptivo del
proyecto, tomando como referencia las consultas definidas en E1.

| ID  | Consulta                                   | Propósito                                                                    |
| --- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| Q4  | Actividad agregada semanal.                | Analizar tendencias de actividad física por usuario.                         |
| Q5  | Comidas por categoría.                     | Identificar patrones de preparación de recetas.                              |
| Q6  | Comparación diaria de actividad y comidas. | Explorar la relación entre actividad física y características nutricionales. |

El notebook incorpora adicionalmente análisis exploratorios, agregaciones
temporales y comparaciones entre indicadores.

## Evaluación de rendimiento

Durante E2 se realizan experimentos para comparar formatos de almacenamiento y
estrategias de organización física de los datos.

Se consideran tres alternativas:

- CSV.
- Parquet sin particionamiento.
- Parquet particionado por fecha.

### Tamaño en disco

| Formato              | Tamaño aproximado |
| -------------------- | ----------------: |
| CSV                  |       1.089,25 MB |
| Parquet              |          15,87 MB |
| Parquet particionado |          15,63 MB |

La utilización de Parquet particionado reduce aproximadamente un 98,56% el
tamaño en disco respecto a la representación CSV evaluada.

### Tiempos de ejecución

| Consulta experimental      |      CSV |  Parquet | Parquet particionado |
| -------------------------- | -------: | -------: | -------------------: |
| Agregación completa        | 0,3484 s | 0,0069 s |             0,0073 s |
| Filtro por fecha           | 0,3774 s | 0,0306 s |             0,0042 s |
| Filtro por fecha y usuario | 0,3889 s | 0,0022 s |             0,0021 s |

Los tiempos corresponden a las medianas obtenidas en los experimentos realizados
sobre la muestra y el entorno local de ejecución.

Los resultados permiten analizar los beneficios asociados a:

- Almacenamiento columnar.
- Compresión de datos.
- Lectura selectiva de columnas.
- Poda de particiones (_partition pruning_).
- Reducción del volumen de datos procesados.

Los experimentos no representan garantías de rendimiento para un ambiente
productivo ni para el volumen futuro de la aplicación.

## Análisis de escalabilidad

Se evalúa la capacidad del procesamiento local mediante experimentos sobre
diferentes volúmenes de datos.

El informe de E2 incorpora proyecciones considerando:

- Volumen histórico disponible.
- Crecimiento operacional a un año.
- Crecimiento operacional a tres años.
- Escenarios de crecimiento de 100 veces.
- Restricciones de memoria, almacenamiento y tiempo de procesamiento.
- Operaciones que podrían generar shuffle en Spark.
- Estrategias de particionamiento y distribución de datos.

Las proyecciones utilizan supuestos explícitos de usuarios activos, frecuencia
de mediciones y tamaño promedio por registro.

Los resultados experimentales respaldan la utilización de procesamiento local
para la muestra evaluada.

La incorporación de procesamiento distribuido deberá justificarse cuando el
volumen de datos, los requerimientos de actualización o las restricciones
operacionales superen la capacidad de una máquina.

## Reproducción del proyecto

### 1. Clonar el repositorio

Clonar el repositorio de GitHub y acceder a su directorio raíz.

### 2. Preparar el entorno

El entorno se administra mediante `uv`.

Una vez disponibles los archivos `pyproject.toml` y `uv.lock`, instalar las
dependencias mediante:

```bash
uv sync
```

Las dependencias principales del pipeline corresponden a DuckDB, pandas,
PyArrow, Matplotlib y Jupyter.

### 3. Obtener los datos

1. Descargar los datasets proporcionados en Canvas.
2. Crear la carpeta `datos_proyecto_INF3862/` en la raíz del repositorio.
3. Ubicar los archivos respetando la estructura indicada en este README.
4. Verificar que los archivos originales no hayan sido modificados.

### 4. Ejecutar el notebook

Desde la raíz del repositorio, iniciar Jupyter mediante:

```bash
uv run jupyter lab
```

Abrir el notebook:

```text
entregas/E2/src/pipeline.ipynb
```

Verificar las rutas de entrada y salida definidas en la sección de configuración
inicial del notebook.

Reiniciar el kernel y ejecutar todas las celdas en orden mediante la opción
`Restart Kernel and Run All Cells`.

### 5. Resultados esperados

El notebook contempla la generación de:

- Perfilamiento de las fuentes originales.
- Selección reproducible de la muestra temporal.
- Normalización de esquemas de mediciones.
- Indicadores de calidad de datos.
- Registros de auditoría.
- Archivos Parquet de la capa Silver.
- Estructuras analíticas de la capa Gold.
- Consultas y visualizaciones exploratorias.
- Experimentos de rendimiento y escalabilidad.

Los tiempos de ejecución pueden variar según el hardware, el sistema operativo,
la memoria disponible y las versiones de las dependencias.

## Organización del repositorio

Estructura objetivo del repositorio:

```text
.
├── README.md
├── decisiones.md
├── pyproject.toml
├── uv.lock
├── .gitignore
├── datos/
│   └── README.md
├── entregas/
│   ├── E1/
│   │   └── informe.pdf
│   ├── E2/
│   │   ├── informe.pdf
│   │   └── src/
│   │       └── pipeline.ipynb
│   └── E3/
│       ├── src/
│       ├── anexos/
│       └── informe.pdf
├── dashboard/                 # React + TypeScript
├── datos_proyecto_INF3862/    # Datos locales
└── datos_procesados/          # Resultados locales
```

Los datos originales y procesados se mantienen fuera del control de versiones.

## Arquitectura final de E3

```mermaid
flowchart LR
    A[Food.com + wearable] --> B[Bronze local / originales]
    B --> C[DuckDB + Python]
    C --> D[Silver Parquet + validaciones]
    D --> E[Gold usuario-día]
    E --> F[Serving agregado y seudonimizado]
    F --> G[React + TypeScript + Vite]
    G --> H[GitHub Pages]
    I[GitHub Actions + checksums] --> G
    J[README + decisiones + metadata] -. gobierno .-> E
```

La exportación es batch. Con el alcance académico, una modificación en origen se
refleja al volver a ejecutar E2/E3, regenerar los JSON de serving y desplegar desde
GitHub Actions; no existe latencia de tiempo real. Para recuperación se reprocesa la
partición o rango afectado desde Bronze/Silver, se validan recuentos y claves y se
reemplaza el artefacto completo de serving. La escritura idempotente evita duplicar
filas. La fecha de exportación y el SHA-256 permiten identificar el snapshot.

### Alternativas tecnológicas por capa

| Capa | Alternativas consideradas | Elección E3 | Justificación |
| --- | --- | --- | --- |
| Almacenamiento analítico | Parquet local, PostgreSQL, lakehouse administrado | Parquet local | El volumen procesado cabe en un equipo; conserva columnar, compresión y lectura con DuckDB sin operar un servicio. |
| Procesamiento | pandas, DuckDB, Spark | DuckDB + pandas | DuckDB resolvió la muestra de 3,2 millones de mediciones en local; Spark agregaría shuffle y operación sin evidencia de necesidad. |
| Serving | API, base OLAP administrada, JSON estático | JSON estático agregado | Dos vistas y datos históricos caben en un patrón de acceso fijo; GitHub Pages no necesita backend ni secretos. |
| Visualización | Tableau/Power BI, Superset, React | React + Recharts | Permite una experiencia web simple, responsiva, versionada y desplegable con el repositorio. |
| Orquestación | GitHub Actions, Airflow, Prefect | GitHub Actions para Pages | Suficiente para build/despliegue; Airflow quedaría pospuesto hasta tener cargas incrementales productivas. |

### Costo, operación y gobierno

- En el proyecto académico el costo marginal esperado está en **decenas de dólares
  o menos por mes**: GitHub, GitHub Pages y Actions se mantienen dentro de planes
  gratuitos; el procesamiento usa recursos locales.
- Una evolución productiva con almacenamiento, orquestación y BI administrados podría
  alcanzar **cientos de dólares mensuales**, determinados por retención, consultas,
  frecuencia de actualización y transferencia de datos. Spark o un warehouse sólo
  serían incorporados cuando el volumen o la concurrencia lo justificaran.
- Se monitorean fallos de build/exportación, recuentos, claves nulas/duplicadas,
  retención Silver, cobertura por fuente, latencia de sincronización y fecha/hash del
  snapshot. No se simulan alertas en tiempo real.
- Como el producto es descriptivo, la degradación de modelo y el reentrenamiento no
  aplican. Sí aplica vigilar cambios de esquema, deriva de cobertura y validez de las
  métricas.
- AuthorId y RecipeId no se publican en los JSON del dashboard. Los roles son
  simulados, no existen credenciales reales y GitHub Pages sirve sólo datos
  agregados permitidos para la entrega.

## Limitaciones y supuestos

- Los datos wearable corresponden a datos sintéticos proporcionados por el
  equipo docente.

- La implementación experimental utiliza una muestra temporal de las mediciones
  disponibles.

- Las fuentes pueden presentar diferentes coberturas temporales. La ausencia de
  mediciones no implica necesariamente ausencia de actividad física.

- Las calorías registradas por dispositivos wearable corresponden a estimaciones
  y no a mediciones clínicas.

- Las recetas preparadas no necesariamente representan la totalidad de los
  alimentos consumidos por un usuario.

- Las métricas nutricionales dependen de las unidades, porciones y
  características de los datos originales.

- La interpretación de pasos y calorías requiere considerar si corresponden a
  valores incrementales o acumulados.

- Las comparaciones entre actividad física y alimentación tienen un alcance
  descriptivo y no permiten establecer causalidad.

- Las proyecciones de crecimiento corresponden a escenarios estimados y no a
  volúmenes productivos observados.

- La estrategia de actualización incremental, idempotencia y recuperación ante
  fallos requiere validación operacional adicional.

## Reproducción de E3

```bash
uv sync
uv run python entregas/E3/src/build_modeling_dataset.py
uv run python entregas/E3/src/export_dashboard.py --allow-public-export
uv run python entregas/E3/src/generate_report.py
cd dashboard
npm ci
npm run build
```

El notebook `entregas/E3/src/pipeline_e3.ipynb` ejecuta el mismo flujo de
modelamiento y deja las evidencias en `entregas/E3/anexos/`. El dashboard se prueba
con `npm run dev` desde `dashboard/` y se publica mediante GitHub Actions.

## Registro de decisiones

Las decisiones funcionales y arquitectónicas, sus justificaciones y los cambios
realizados durante el proyecto se documentan en
[`decisiones.md`](decisiones.md).

El registro mantiene la trazabilidad de las decisiones adoptadas durante las
tres entregas, considerando la evidencia experimental obtenida y las
alternativas tecnológicas evaluadas.

## Referencias

- Hagedorn, S. (2026). Clase 00:
- Hagedorn, S. (2026). Material docente de las clases de ETL/ELT, sistemas
  distribuidos, Hadoop y Spark del curso INF3862.
- Hagedorn, S. (2026). Proyecto del curso: Una plataforma de datos para recetas
  y wearables. INF3862.
- [Food.com Recipes and Reviews — Kaggle](https://www.kaggle.com/datasets/irkaal/foodcom-recipes-and-reviews).
- [DuckDB Documentation](https://duckdb.org/docs/).
- [Apache Parquet](https://parquet.apache.org/).
- [Apache Spark Documentation](https://spark.apache.org/docs/latest/).
- [uv Documentation](https://docs.astral.sh/uv/).

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / "entregas" / "E3" / "informe.pdf"

styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        name="E3Title",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=25,
        leading=28,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=12,
    )
)
styles.add(
    ParagraphStyle(
        name="E3Heading",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=19,
        textColor=colors.HexColor("#0f766e"),
        spaceAfter=9,
    )
)
styles.add(
    ParagraphStyle(
        name="E3Subheading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=13,
        textColor=colors.HexColor("#1e293b"),
        spaceBefore=5,
        spaceAfter=3,
    )
)
styles.add(
    ParagraphStyle(
        name="E3Body",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11.2,
        textColor=colors.HexColor("#172033"),
        spaceAfter=5,
    )
)
styles.add(
    ParagraphStyle(
        name="E3Small",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=7.2,
        leading=9,
        textColor=colors.HexColor("#475569"),
        spaceAfter=3,
    )
)
styles.add(
    ParagraphStyle(
        name="E3Callout",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11.2,
        textColor=colors.HexColor("#134e4a"),
        backColor=colors.HexColor("#f0fdfa"),
        borderColor=colors.HexColor("#0f766e"),
        borderWidth=0,
        borderPadding=7,
        spaceBefore=4,
        spaceAfter=6,
    )
)


def para(text: str, style: str = "E3Body") -> Paragraph:
    return Paragraph(text, styles[style])


def heading(text: str) -> Paragraph:
    return Paragraph(text, styles["E3Heading"])


def subheading(text: str) -> Paragraph:
    return Paragraph(text, styles["E3Subheading"])


def bullet(text: str) -> Paragraph:
    return Paragraph(f"• {text}", styles["E3Body"])


def table(rows: list[list[str]], widths: list[float]) -> Table:
    data = [[Paragraph(str(cell), styles["E3Small"]) for cell in row] for row in rows]
    result = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    result.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8f3f1")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#134e4a")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    return result


def footer(canvas, document) -> None:
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#cbd5e1"))
    canvas.line(15 * mm, 12 * mm, A4[0] - 15 * mm, 12 * mm)
    canvas.setFont("Helvetica", 7)
    canvas.setFillColor(colors.HexColor("#64748b"))
    canvas.drawString(15 * mm, 8 * mm, "Food & Activity Insights · INF3862 · Entrega 3")
    canvas.drawRightString(A4[0] - 15 * mm, 8 * mm, str(document.page))
    canvas.restoreState()


doc = SimpleDocTemplate(
    str(OUTPUT),
    pagesize=A4,
    rightMargin=15 * mm,
    leftMargin=15 * mm,
    topMargin=14 * mm,
    bottomMargin=16 * mm,
    title="INF3862 · Entrega 3 · Food & Activity Insights",
    author="Proyecto individual INF3862",
)

story = []

# Página 1
story += [
    para("INF3862 · PLATAFORMAS BIG DATA PARA DATA SCIENCE", "E3Small"),
    Spacer(1, 8 * mm),
    Paragraph("Food & Activity Insights", styles["E3Title"]),
    para("Entrega 3 — datos de modelamiento, producto analítico y arquitectura final", "E3Subheading"),
    Spacer(1, 5 * mm),
    para("<b>Producto:</b> dashboard descriptivo que integra actividad wearable, nutrición estimada de recetas y sesiones deportivas. El alcance es exploratorio; no entrega diagnósticos, recomendaciones clínicas ni balance energético real.", "E3Callout"),
    table(
        [
            ["Indicador", "Resultado"],
            ["Producto web", "2 vistas completas: usuario y administrador, sin placeholders."],
            ["Gold", "14.015 filas usuario-día; 300 usuarios y 61 fechas observadas."],
            ["Modelamiento", "10 features, incluida una ventana temporal de siete días."],
            ["Baseline", "Promedio histórico por usuario; MAE de referencia 3.297,07 pasos."],
        ],
        [45 * mm, 130 * mm],
    ),
    subheading("Evolución desde E1 y E2"),
    para("E1 definió el caso y los modelos OLTP/OLAP. E2 implementó ELT Bronze–Silver–Gold, validaciones, Parquet y análisis de escala. E3 agrega la tabla temporal, un baseline honesto, una capa serving estática, el dashboard, la arquitectura concreta y el plan operacional."),
    subheading("Ubicación"),
    para("Repositorio: https://github.com/a-hognose-snake/food-activity-insights"),
    para("Dashboard: https://a-hognose-snake.github.io/food-activity-insights/"),
    para("Proyecto individual · Pontificia Universidad Católica de Chile · 16 de diciembre de 2026"),
    PageBreak(),
]

# Página 2
story += [
    heading("1. Definición del producto y dataset"),
    subheading("Pregunta de uso"),
    para("¿Cómo evolucionan los patrones registrados de actividad física y alimentación de un usuario, considerando cobertura desigual y sin atribuir causalidad?"),
    subheading("Unidad de observación"),
    para("Una fila por combinación de <b>AuthorId</b> y <b>fecha_local</b>. Para construir ventanas de calendario completas, E3 materializa 18.300 combinaciones potenciales (300 usuarios × 61 fechas); los valores ausentes permanecen nulos."),
    subheading("Variable objetivo / métrica"),
    para("La métrica evaluada es <b>pasos_totales</b> del día actual para verificar un baseline trivial. El producto principal no predice: compara indicadores del período seleccionado contra un período anterior de igual duración y presenta cobertura y denominadores."),
    table(
        [
            ["Fuente", "Unidad original", "Transformación hacia usuario-día"],
            ["Wearable", "Medición", "Deduplicación, normalización, fecha local y agregación diaria."],
            ["Comidas + recetas", "Receta preparada", "Join por RecipeId y suma de porciones, calorías y macronutrientes."],
            ["Sesiones", "Sesión", "Suma de duración, distancia y calorías por fecha local."],
        ],
        [35 * mm, 45 * mm, 95 * mm],
    ),
    subheading("Disponibilidad temporal"),
    bullet("Gold cubre 61 fechas observadas: 15-12-2007 a 13-02-2008."),
    bullet("La muestra wearable sólo tiene mediciones entre 16-12-2007 y 29-12-2007."),
    bullet("Comidas y sesiones tienen una cobertura más amplia; 61 fechas no implican 61 días de wearable."),
    para("<b>Regla obligatoria:</b> ausencia de registros no implica ausencia de actividad o alimentación. Las visualizaciones no sustituyen nulos por cero.", "E3Callout"),
    PageBreak(),
]

# Página 3
story += [
    heading("2. Variables, ventana temporal y fuga"),
    table(
        [
            ["Variable", "Origen", "Transformación"],
            ["pasos_promedio_7d_previos", "pasos_totales", "Promedio de 7 días calendario anteriores."],
            ["calorias_actividad_promedio_7d_previos", "calorias_registradas", "Promedio anterior, ignorando nulos."],
            ["comidas_acumuladas_7d_previas", "cantidad_comidas", "Suma de siete días anteriores."],
            ["minutos_sesiones_acumulados_7d_previos", "actividad_minutos", "Suma de siete días anteriores."],
            ["fc_promedio_7d_previo", "fc_promedio", "Promedio descriptivo de días válidos."],
            ["dias_medicion/comida/sesion_7d_previos", "Flags de cobertura", "Conteo de días con cada fuente."],
            ["dia_semana, es_fin_semana", "fecha_local", "Variables derivadas del calendario."],
        ],
        [65 * mm, 45 * mm, 65 * mm],
    ),
    subheading("Prevención de fuga"),
    bullet("Se completa el calendario antes de calcular ventanas."),
    bullet("Se aplica shift(1) antes de cada ventana, excluyendo el día actual."),
    bullet("No se usan valores futuros ni resultados calculados con la fila objetivo."),
    bullet("El split es temporal, no aleatorio."),
    bullet("El promedio histórico se estima con train y sólo después se aplica a evaluación."),
    subheading("Separación temporal"),
    table(
        [
            ["Partición", "Fechas", "Filas con objetivo"],
            ["Train", "16-12-2007 a 24-12-2007", "2.133"],
            ["Evaluación", "25-12-2007 a 29-12-2007", "1.218"],
        ],
        [45 * mm, 80 * mm, 50 * mm],
    ),
    para("La fecha de corte 25-12-2007 conserva pasado antes de futuro. 1.197 filas tienen baseline del propio usuario disponible."),
    PageBreak(),
]

# Página 4
story += [
    heading("3. Implementación y baseline descriptivo"),
    subheading("Pipeline E3"),
    bullet("build_modeling_dataset.py lee Gold y construye el calendario usuario-día."),
    bullet("Calcula diez features temporales y de cobertura."),
    bullet("Separa train/evaluación, ajusta el promedio histórico por usuario y calcula error absoluto."),
    bullet("Persiste Parquet, CSV de evaluación y JSON con metadatos."),
    bullet("export_dashboard.py seudonimiza usuarios y genera tres JSON más metadata con SHA-256."),
    para("<b>Baseline:</b> promedio de pasos históricos del usuario en train. Resultado de referencia: <b>MAE = 3.297,07 pasos</b> sobre 1.197 filas de evaluación con baseline. No se concluye que el baseline sea bueno; se demuestra una evaluación honesta y reproducible.", "E3Callout"),
    subheading("Producto analítico"),
    table(
        [
            ["Vista", "Contenido implementado"],
            ["Usuario", "Selector de perfil y fechas, seis KPIs, comparación temporal, pasos, calorías, macronutrientes y cobertura."],
            ["Administrador", "Usuarios, filas, mediciones Silver, retención, duplicados, latencia, cobertura, controles y trazabilidad."],
            ["Login", "Selector de rol demostrativo, sin credenciales ni autorización real."],
        ],
        [40 * mm, 135 * mm],
    ),
    para("Las comparaciones usan un período anterior de igual duración, sólo valores válidos y no representan una meta clínica. Las fechas sin registros permanecen como huecos."),
    PageBreak(),
]

# Página 5
story += [
    heading("4. Arquitectura tecnológica final"),
    para("<b>Food.com + wearable → Bronze local → DuckDB/Python → Silver Parquet + validaciones → Gold usuario-día → exportador agregado + seudónimos → Serving JSON + metadata → React/TypeScript/Vite → GitHub Actions → GitHub Pages</b>", "E3Callout"),
    table(
        [
            ["Capa", "Plataforma", "Responsabilidad"],
            ["Fuentes", "CSV, JSONL, Parquet", "Recetas, reseñas, dispositivos, mediciones, sesiones y comidas."],
            ["Bronze/Silver", "Python + DuckDB + Parquet", "Ingesta, homologación, deduplicación, validaciones y reproceso."],
            ["Gold", "DuckDB + Parquet", "Hechos y dimensiones agregados a usuario-día."],
            ["Modelamiento", "pandas + PyArrow", "Calendario, features de siete días, split y baseline."],
            ["Serving", "JSON estático", "Datos agregados, seudónimos, resumen administrativo y hashes."],
            ["Consumo", "React + TypeScript + Recharts", "Dos vistas responsivas y filtros válidos."],
            ["Despliegue", "GitHub Actions + Pages", "Build reproducible y publicación estática."],
        ],
        [33 * mm, 48 * mm, 94 * mm],
    ),
    subheading("Decisión clave"),
    para("No se adopta Spark, Airflow, un warehouse ni una API porque la muestra cabe localmente y el consumo es histórico y fijo. Esas piezas se incorporarían sólo si aumentaran el volumen, la frecuencia de actualización o la concurrencia."),
    subheading("Versión de datos"),
    para("El snapshot usa esquema 1.0.0, fecha/hora de exportación, conteos, lista de archivos y SHA-256. El Parquet de modelamiento posee su propio hash, lo que permite reconstruir la evidencia desde el mismo commit."),
    PageBreak(),
]

# Página 6
story += [
    heading("5. Alternativas tecnológicas y costo"),
    table(
        [
            ["Capa", "Alternativas", "Elección", "Desventaja aceptada"],
            ["Almacenamiento", "Parquet / PostgreSQL / lakehouse", "Parquet local por compresión y lectura columnar.", "Sin servicio multiusuario."],
            ["Procesamiento", "pandas / DuckDB / Spark", "DuckDB + pandas por evidencia E2.", "No escala horizontalmente sin rediseño."],
            ["Serving", "JSON / API / warehouse", "JSON agregado por dos vistas históricas.", "Actualizar exige regenerar artefactos."],
            ["Consumo", "Power BI / Superset / React", "React por control de UX y publicación web.", "Más trabajo que una herramienta BI."],
            ["Orquestación", "Actions / Airflow / Prefect", "Actions para build/despliegue académico.", "No orquesta incrementales productivos."],
        ],
        [28 * mm, 43 * mm, 60 * mm, 44 * mm],
    ),
    subheading("Costo mensual"),
    bullet("<b>Académico actual: decenas de dólares o menos.</b> GitHub, Pages y Actions operan dentro de cuota; E2/E3 se ejecutan localmente."),
    bullet("<b>Evolución productiva: cientos de dólares mensuales.</b> Object storage, orquestador, catálogo y BI dependen de retención, transferencia, cómputo, consultas y disponibilidad."),
    bullet("<b>Miles sólo con escala o SLA.</b> Spark, warehouse y servicios multi-región no se justifican con esta muestra."),
    subheading("Piezas postergadas"),
    para("Backend privado, autenticación real, streaming, catálogo central, feature store, monitoreo en tiempo real y GenAI. Se posponen porque no resuelven una necesidad demostrada del caso actual y elevarían la operación."),
    PageBreak(),
]

# Página 7
story += [
    heading("6. Operación, actualización y recuperación"),
    subheading("Frecuencia y actualización"),
    para("Se propone actualización batch diaria para una futura operación. Cuando cambia un origen se ejecutan E2/E3 en orden, se regeneran Gold, el dataset temporal y los JSON; luego GitHub Actions construye y publica Pages. La latencia es de ciclo batch, no tiempo real."),
    subheading("Idempotencia y fallos"),
    bullet("Identificar particiones o fechas afectadas por recepción tardía."),
    bullet("Releer originales desde Bronze y reconstruir Silver/Gold para ese rango."),
    bullet("Validar recuentos, claves nulas/duplicadas, retención y cobertura."),
    bullet("Reemplazar la salida completa, no anexar archivos ambiguos."),
    bullet("Regenerar metadata y hashes antes de publicar."),
    subheading("Recuperación"),
    para("Ante una carga fallida se conserva la versión anterior publicada, se rellena o corrige el rango, se comparan controles y se repite el paso completo. La deduplicación por dispositivo/timestamp y la clave usuario-fecha evitan duplicar observaciones."),
    para("<b>Límite:</b> la interfaz muestra resultados históricos. El workflow actual automatiza build y publicación web; el reproceso incremental continúa como diseño operativo por validar.", "E3Callout"),
    subheading("Trazabilidad"),
    para("Metadata con versión de esquema, fecha, fuente, conteos y lista de archivos; SHA-256 de actividad y modelamiento; commits, workflow y anexos de calidad como linaje de la entrega."),
    PageBreak(),
]

# Página 8
story += [
    heading("7. Monitoreo, accesos y gobierno"),
    table(
        [
            ["Dimensión", "Señal", "Acción"],
            ["Pipeline", "Recuentos, retención, estado de build/exportación", "Bloquear publicación y reprocesar."],
            ["Calidad", "Claves, rangos, joins y duplicados", "Investigar rango y regla afectada."],
            ["Cobertura", "Días con cada fuente y tres fuentes", "Marcar comparaciones frágiles."],
            ["Frescura", "Fecha de exportación y rango", "Detectar actualización atrasada."],
            ["Producto", "Carga web, lint/build y hash", "Rollback a artefacto anterior."],
        ],
        [33 * mm, 88 * mm, 54 * mm],
    ),
    subheading("Accesos y sensibilidad"),
    bullet("AuthorId se reemplaza por usuario_001…usuario_300; RecipeId no se publica."),
    bullet("Los datos wearables del curso son sintéticos; no se publican originales, Silver ni secretos."),
    bullet("Los roles frontend son simulados; cambiar a administrador no constituye autorización."),
    bullet("GitHub Pages es público; un entorno privado requeriría backend y control por rol."),
    subheading("Gobierno"),
    para("README, decisiones.md, metadata, scripts, anexos y PDF forman el registro. La cobertura, licencia y límites interpretativos deben revisarse antes de publicar derivados fuera del curso."),
    subheading("GenAI y reentrenamiento"),
    para("No se incorpora GenAI. Tampoco aplica degradación de modelo ni reentrenamiento, porque el producto es descriptivo. Sí se vigilan esquema, deriva de cobertura y validez de métricas."),
    PageBreak(),
]

# Página 9
story += [
    heading("8. Versionamiento, reproducibilidad y evidencia"),
    subheading("Archivos de entrega"),
    table(
        [
            ["Entregable", "Contenido"],
            ["pipeline_e3.ipynb", "Construcción, validaciones, split y baseline ejecutable."],
            ["build_modeling_dataset.py", "Dataset, features, evaluación y artefactos."],
            ["export_dashboard.py", "Seudonimización, serving, admin, metadata y hashes."],
            ["tabla_modelamiento_usuario_dia.parquet", "18.300 filas de calendario con diez features."],
            ["resumen_modelamiento_e3.json", "Fechas, conteos, MAE, features y hash."],
            ["dashboard/", "Frontend React de usuario y administrador."],
            ["informe.pdf", "Síntesis final en diez páginas."],
        ],
        [72 * mm, 103 * mm],
    ),
    subheading("Validaciones ejecutadas"),
    bullet("Notebook E3 ejecutado de principio a fin con nbconvert."),
    bullet("Scripts Python compilados y ejecutados con uv run."),
    bullet("TypeScript y Vite construyen sin errores."),
    bullet("ESLint finaliza sin errores."),
    bullet("Ambas vistas y rutas se comprobaron en navegador local."),
    subheading("Comandos"),
    para("uv sync<br/>uv run python entregas/E3/src/build_modeling_dataset.py<br/>uv run python entregas/E3/src/export_dashboard.py --allow-public-export<br/>cd dashboard &amp;&amp; npm ci &amp;&amp; npm run lint &amp;&amp; npm run build"),
    PageBreak(),
]

# Página 10
story += [
    heading("9. Conclusiones y cumplimiento"),
    subheading("Conclusión técnica"),
    para("La solución prioriza coherencia por sobre complejidad: DuckDB y Parquet bastan para E2/E3; el dashboard consume un serving pequeño; el producto deja sólo dos vistas completas; y las comparaciones respetan cobertura, nulos y temporalidad."),
    table(
        [
            ["Criterio", "Evidencia"],
            ["Dataset, objetivo, cinco features, ventana, fuga y versión", "Notebook, script, JSON y páginas 2–3."],
            ["Dashboard o modelo base y referencia trivial", "Dos vistas completas, baseline temporal y MAE de referencia."],
            ["Arquitectura y tres capas comparadas", "Diagrama, cinco comparaciones y costo."],
            ["Actualización, recuperación, trazabilidad y monitoreo", "Plan operativo, hashes, controles y workflow."],
            ["Accesos y gobierno", "Seudonimización, roles simulados y exclusión de secretos/originales."],
            ["Evolución desde E1/E2", "Dashboard descriptivo preservado; Gold E2 evoluciona a serving E3."],
        ],
        [75 * mm, 100 * mm],
    ),
    subheading("Limitación principal"),
    para("El dashboard no recibe datos en tiempo real ni tiene autorización real. Son límites explícitos de GitHub Pages y del alcance académico. La prioridad fue una entrega reproducible, simple, honesta y visualmente completa."),
    para("<b>Resultado:</b> E3 queda lista para evaluación con dataset temporal, baseline descriptivo, producto de dos roles, arquitectura y operación documentadas, y entregables ejecutables en el repositorio.", "E3Callout"),
]

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"Generado: {OUTPUT}")

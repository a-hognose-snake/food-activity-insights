from pathlib import Path
from datetime import datetime, timezone
import argparse
import json
import hashlib

import duckdb
import pandas as pd


# ======================================================
# 1. Configuración de rutas
# ======================================================

ROOT = Path(__file__).resolve().parents[3]

GOLD = ROOT / "datos_procesados" / "gold"

OUTPUT = ROOT / "dashboard" / "public" / "data"

E2_ANNEXES = ROOT / "entregas" / "E2" / "anexos"

OUTPUT.mkdir(parents=True, exist_ok=True)

parser = argparse.ArgumentParser()

parser.add_argument(
    "--allow-public-export",
    action="store_true"
)

args = parser.parse_args()

if not args.allow_public_export:
    raise SystemExit(
        "Confirma previamente los permisos de publicación."
    )

con = duckdb.connect(database=":memory:")


# ======================================================
# 2. Lectura de Gold
# ======================================================

fact = con.read_parquet(
    str(GOLD / "fact_actividad_diaria.parquet")
).df()

usuarios = con.read_parquet(
    str(GOLD / "dim_usuario.parquet")
).df()

fechas = con.read_parquet(
    str(GOLD / "dim_fecha.parquet")
).df()


# ======================================================
# 3. Validaciones
# ======================================================

assert not fact.empty

assert not fact[
    ["AuthorId", "fecha_local"]
].isna().any().any()

assert not fact.duplicated(
    subset=["AuthorId", "fecha_local"]
).any()

assert usuarios["AuthorId"].is_unique

assert fact["AuthorId"].isin(
    usuarios["AuthorId"]
).all()

print("Validaciones Gold exitosas.")

# ======================================================
# 4. Identificadores de usuarios
# ======================================================

# Publicar un identificador derivado; el AuthorId original se conserva
# solamente en la capa local Gold.

usuarios_ordenados = sorted(
    usuarios["AuthorId"].astype(int).tolist()
)

mapa_publico = {
    author_id: f"usuario_{indice:03d}"
    for indice, author_id in enumerate(
        usuarios_ordenados,
        start=1,
    )
}

fact["user_id"] = fact["AuthorId"].map(mapa_publico)

fact["fecha_local"] = pd.to_datetime(
    fact["fecha_local"]
).dt.strftime("%Y-%m-%d")

fact = fact.sort_values(
    ["AuthorId", "fecha_local"]
)


# ======================================================
# 5. Dimensión de usuarios
# ======================================================

perfiles = usuarios[["AuthorId"]].copy()

perfiles["user_id"] = perfiles["AuthorId"].map(
    mapa_publico
)

perfiles["display_name"] = perfiles["user_id"].str.replace(
    "usuario_",
    "Usuario ",
    regex=False,
)

usuarios_con_datos = set(fact["user_id"])

perfiles["has_data"] = perfiles["user_id"].isin(
    usuarios_con_datos
)

perfiles = perfiles.sort_values("AuthorId")[[
    "user_id",
    "display_name",
    "has_data",
]]

fact = fact.drop(columns="AuthorId")

# ======================================================
# 6. Función de exportación
# ======================================================

def exportar_json(df, nombre):

    ruta = OUTPUT / nombre

    df.to_json(
        ruta,
        orient="records",
        force_ascii=False,
        date_format="iso",
        double_precision=6
    )

    size_kb = ruta.stat().st_size / 1024

    print(
        f"{nombre}: "
        f"{len(df):,} registros | "
        f"{size_kb:,.2f} KB"
    )

    return ruta


# ======================================================
# 7. Exportar datasets
# ======================================================

ruta_usuarios = exportar_json(
    perfiles,
    "users.json"
)

ruta_actividad = exportar_json(
    fact,
    "activity_daily.json"
)

resumen_pipeline = pd.read_csv(
    E2_ANNEXES / "resumen_pipeline.csv"
).set_index("indicador")["valor"]

calidad = pd.read_csv(
    E2_ANNEXES / "calidad_resumen_calidad.csv"
)

validacion_gold = pd.read_csv(
    E2_ANNEXES / "control_gold.csv"
).iloc[0]

admin_summary = {
    "users": int(len(perfiles)),
    "users_with_data": int(fact["user_id"].nunique()),
    "records": int(len(fact)),
    "observed_dates": int(fact["fecha_local"].nunique()),
    "date_range": {
        "start": str(fact["fecha_local"].min()),
        "end": str(fact["fecha_local"].max()),
    },
    "source_coverage": {
        "measurements": int(fact["tiene_mediciones"].sum()),
        "meals": int(fact["tiene_comidas"].sum()),
        "sessions": int(fact["tiene_sesiones"].sum()),
        "activity_and_nutrition": int(
            fact["tiene_actividad_nutricion"].sum()
        ),
        "all_three_sources": int(
            fact["tiene_tres_fuentes"].sum()
        ),
    },
    "latency": {
        "average_hours": float(
            fact["latencia_promedio_horas"].dropna().mean()
        ),
        "rows_with_late_measurements": int(
            (fact["mediciones_tardias"].fillna(0) > 0).sum()
        ),
    },
    "e2_pipeline": {
        "measurement_sample": int(
            resumen_pipeline["Registros de la muestra Bronze"]
        ),
        "silver_measurements": int(
            resumen_pipeline["Registros Silver"]
        ),
        "duplicates_removed": int(
            resumen_pipeline["Registros rechazados"]
        ),
        "silver_retention_pct": float(
            resumen_pipeline["Retención Silver (%)"]
        ),
        "quality_controls": calidad.to_dict(orient="records"),
        "gold_duplicate_keys": int(validacion_gold["duplicados"]),
        "gold_null_keys": int(validacion_gold["claves_nulas"]),
    },
}

with open(
    OUTPUT / "admin_summary.json",
    "w",
    encoding="utf-8",
) as archivo:
    json.dump(
        admin_summary,
        archivo,
        indent=2,
        ensure_ascii=False,
        allow_nan=False,
    )

# ======================================================
# 8. Metadata y versionamiento
# ======================================================

metadata = {
    "project": "Food & Activity Insights",
    "schema_version": "1.0.0",
    "source": "E2 - Gold",
    "granularity": "user-day",
    "privacy": "pseudonymized user ids; no raw identifiers",
    "exported_at": datetime.now(
        timezone.utc
    ).isoformat(),

    "date_range": {
        "start": str(
            pd.to_datetime(
                fechas["fecha_local"]
            ).min().date()
        ),
        "end": str(
            pd.to_datetime(
                fechas["fecha_local"]
            ).max().date()
        )
    },

    "counts": {
        "users": int(len(perfiles)),
        "users_with_data": int(
            fact["user_id"].nunique()
        ),
        "records": int(len(fact)),
        "observed_dates": int(
            fact["fecha_local"].nunique()
        )
    },

    "coverage": {
        "measurements": int(
            fact["tiene_mediciones"].sum()
        ),
        "meals": int(
            fact["tiene_comidas"].sum()
        ),
        "sessions": int(
            fact["tiene_sesiones"].sum()
        )
    },

    "dataset_sha256": hashlib.sha256(
        ruta_actividad.read_bytes()
    ).hexdigest(),
    "files": [
        "users.json",
        "activity_daily.json",
        "admin_summary.json",
    ],
}

with open(
    OUTPUT / "metadata.json",
    "w",
    encoding="utf-8"
) as archivo:

    json.dump(
        metadata,
        archivo,
        indent=2,
        ensure_ascii=False,
        allow_nan=False
    )

con.close()

print("\nExportación finalizada.")
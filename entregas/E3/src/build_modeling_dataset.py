from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[3]
GOLD = ROOT / "datos_procesados" / "gold"
ANNEXES = ROOT / "entregas" / "E3" / "anexos"

ANNEXES.mkdir(parents=True, exist_ok=True)

fact_path = GOLD / "fact_actividad_diaria.parquet"
users_path = GOLD / "dim_usuario.parquet"
dates_path = GOLD / "dim_fecha.parquet"

fact = pd.read_parquet(fact_path)
users = pd.read_parquet(users_path)
dates = pd.read_parquet(dates_path)

fact["fecha_local"] = pd.to_datetime(fact["fecha_local"])
dates["fecha_local"] = pd.to_datetime(dates["fecha_local"])

complete_index = pd.MultiIndex.from_product(
    [users["AuthorId"].sort_values(), dates["fecha_local"]],
    names=["AuthorId", "fecha_local"],
)
modeling = (
    pd.DataFrame(index=complete_index)
    .reset_index()
    .merge(fact, on=["AuthorId", "fecha_local"], how="left")
    .sort_values(["AuthorId", "fecha_local"])
    .reset_index(drop=True)
)

modeling["tiene_mediciones"] = modeling["tiene_mediciones"].fillna(False)
modeling["tiene_comidas"] = modeling["tiene_comidas"].fillna(False)
modeling["tiene_sesiones"] = modeling["tiene_sesiones"].fillna(False)

numeric_windows = {
    "pasos_promedio_7d_previos": "pasos_totales",
    "calorias_actividad_promedio_7d_previos": "calorias_registradas",
    "comidas_acumuladas_7d_previas": "cantidad_comidas",
    "minutos_sesiones_acumulados_7d_previos": "actividad_minutos",
    "fc_promedio_7d_previo": "fc_promedio",
}
coverage_windows = {
    "dias_medicion_7d_previos": "tiene_mediciones",
    "dias_comida_7d_previos": "tiene_comidas",
    "dias_sesion_7d_previos": "tiene_sesiones",
}

for output_name, source_name in numeric_windows.items():
    values = modeling.groupby("AuthorId")[source_name].shift(1)
    if "acumulad" in output_name:
        modeling[output_name] = values.groupby(modeling["AuthorId"]).transform(
            lambda window: window.rolling(7, min_periods=1).sum()
        )
    else:
        modeling[output_name] = values.groupby(modeling["AuthorId"]).transform(
            lambda window: window.rolling(7, min_periods=1).mean()
        )

for output_name, source_name in coverage_windows.items():
    values = modeling.groupby("AuthorId")[source_name].shift(1).astype(float)
    modeling[output_name] = values.groupby(modeling["AuthorId"]).transform(
        lambda window: window.rolling(7, min_periods=1).sum()
    )

modeling["dia_semana"] = modeling["fecha_local"].dt.day_of_week
modeling["es_fin_semana"] = modeling["dia_semana"] >= 5

measured_dates = sorted(
    modeling.loc[modeling["tiene_mediciones"], "fecha_local"].dt.date.unique()
)
split_at = measured_dates[int(len(measured_dates) * 0.7)]
modeling["split"] = "sin_objetivo"
modeling.loc[
    modeling["tiene_mediciones"] & (modeling["fecha_local"].dt.date < split_at),
    "split",
] = "train"
modeling.loc[
    modeling["tiene_mediciones"] & (modeling["fecha_local"].dt.date >= split_at),
    "split",
] = "evaluation"

features = list(numeric_windows) + list(coverage_windows) + [
    "dia_semana",
    "es_fin_semana",
]
modeling_columns = ["AuthorId", "fecha_local", *features, "pasos_totales", "split"]
modeling = modeling[modeling_columns]

train = modeling.loc[
    (modeling["split"] == "train") & modeling["pasos_totales"].notna()
].copy()
evaluation = modeling.loc[
    (modeling["split"] == "evaluation") & modeling["pasos_totales"].notna()
].copy()

user_baseline = train.groupby("AuthorId")["pasos_totales"].mean()
evaluation["pasos_baseline_historico"] = evaluation["AuthorId"].map(user_baseline)
baseline_rows = evaluation.loc[evaluation["pasos_baseline_historico"].notna()].copy()
baseline_rows["error_absoluto"] = (
    baseline_rows["pasos_totales"] - baseline_rows["pasos_baseline_historico"]
).abs()

assert not train.empty and not evaluation.empty
assert (train["fecha_local"].max() < evaluation["fecha_local"].min())
assert all(
    date < split_at
    for date in train["fecha_local"].dt.date.tolist()
)

modeling_path = ANNEXES / "tabla_modelamiento_usuario_dia.parquet"
evaluation_path = ANNEXES / "evaluacion_baseline_usuario_dia.csv"
modeling.to_parquet(modeling_path, index=False)
baseline_rows.to_csv(evaluation_path, index=False)

summary = {
    "unit": "usuario-día con calendario completo dentro del rango observado",
    "target": "pasos_totales del día actual (solo evaluación descriptiva)",
    "features": features,
    "window": "7 días calendario anteriores; el día actual se excluye mediante shift(1)",
    "split_date": str(split_at),
    "train_rows": int(len(train)),
    "evaluation_rows": int(len(evaluation)),
    "baseline_evaluation_rows": int(len(baseline_rows)),
    "baseline_mae_steps": float(baseline_rows["error_absoluto"].mean()),
    "train_date_range": {
        "start": str(train["fecha_local"].min().date()),
        "end": str(train["fecha_local"].max().date()),
    },
    "evaluation_date_range": {
        "start": str(evaluation["fecha_local"].min().date()),
        "end": str(evaluation["fecha_local"].max().date()),
    },
    "dataset_sha256": hashlib.sha256(modeling_path.read_bytes()).hexdigest(),
}

summary_path = ANNEXES / "resumen_modelamiento_e3.json"
summary_path.write_text(
    json.dumps(summary, indent=2, ensure_ascii=False),
    encoding="utf-8",
)

print(json.dumps(summary, indent=2, ensure_ascii=False))

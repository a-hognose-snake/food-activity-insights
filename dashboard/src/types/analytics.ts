export interface UserProfile {
  user_id: string
  display_name: string
  has_data: boolean
}

export interface DailyActivity {
  user_id: string
  fecha_local: string

  // Actividad física
  cantidad_mediciones: number | null
  dispositivos_activos: number | null
  pasos_totales: number | null
  calorias_registradas: number | null
  fc_promedio: number | null
  fc_minima: number | null
  fc_maxima: number | null
  mediciones_fc_validas: number | null
  cobertura_fc_pct: number | null

  // Nutrición
  cantidad_comidas: number | null
  porciones_consumidas: number | null
  calorias_ingeridas: number | null
  proteinas_g: number | null
  carbohidratos_g: number | null
  grasas_g: number | null
  fibra_g: number | null
  azucar_g: number | null
  sodio_mg: number | null

  // Sesiones deportivas
  cantidad_sesiones: number | null
  actividad_minutos: number | null
  distancia_km: number | null
  calorias_sesiones: number | null

  // Calidad
  latencia_promedio_horas: number | null
  mediciones_tardias: number | null

  // Cobertura
  tiene_mediciones: boolean
  tiene_comidas: boolean
  tiene_sesiones: boolean
  tiene_actividad_nutricion: boolean
  tiene_tres_fuentes: boolean
}

export interface DatasetMetadata {
  project: string
  schema_version: string
  source: string
  granularity: string
  privacy: string
  exported_at: string

  date_range: {
    start: string
    end: string
  }

  counts: {
    users: number
    users_with_data: number
    records: number
    observed_dates: number
  }

  coverage: {
    measurements: number
    meals: number
    sessions: number
  }

  dataset_sha256: string
  files: string[]
}

export interface QualityControl {
  tabla: string
  filas_ingresadas: number
  tiempo_segundos: number
  filas_esperadas: number
  diferencia: number
  estado: string
  registros_por_segundo: number
}

export interface AdminSummary {
  users: number
  users_with_data: number
  records: number
  observed_dates: number
  date_range: DateRange
  source_coverage: {
    measurements: number
    meals: number
    sessions: number
    activity_and_nutrition: number
    all_three_sources: number
  }
  latency: {
    average_hours: number
    rows_with_late_measurements: number
  }
  e2_pipeline: {
    measurement_sample: number
    silver_measurements: number
    duplicates_removed: number
    silver_retention_pct: number
    quality_controls: QualityControl[]
    gold_duplicate_keys: number
    gold_null_keys: number
  }
}

export interface AnalyticsDataset {
  users: UserProfile[]
  activity: DailyActivity[]
  metadata: DatasetMetadata
  admin: AdminSummary
}

export interface DateRange {
  start: string
  end: string
}
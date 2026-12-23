export type SchematicId =
  | 'bench_press'
  | 'incline_bench'
  | 'chest_fly'
  | 'lat_pulldown'
  | 'cable_row'
  | 'shoulder_press'
  | 'lateral_raise'
  | 'bicep_curl'
  | 'tricep_pushdown'
  | 'squat'
  | 'leg_press'
  | 'romanian_deadlift'
  | 'leg_curl'
  | 'leg_extension'
  | 'calf_raise'
  | 'core_crunch'

export interface Exercise {
  id: string
  name: string
  schematic: SchematicId
  note?: string
  isSeed?: boolean
}

export interface TemplateExercise {
  exerciseId: string
  defaultSets: number
}

export interface WorkoutTemplate {
  id: string
  name: string
  exercises: TemplateExercise[]
  isSeed?: boolean
}

export interface SetEntry {
  id: string
  weight: number
  reps: number
  completed: boolean
}

export interface SessionExercise {
  id: string
  exerciseId: string
  sets: SetEntry[]
}

export interface WorkoutSession {
  id: string
  templateId?: string
  name: string
  date: string
  completedAt: string
  exercises: SessionExercise[]
  isSeed?: boolean
}

export interface ActiveWorkout {
  id: string
  templateId?: string
  name: string
  startedAt: string
  exercises: SessionExercise[]
}

export type WeightStep = 1.25 | 2.5 | 5

export interface AppSettings {
  weightStep: WeightStep
}

export interface AppStateData {
  version: number
  exercises: Exercise[]
  templates: WorkoutTemplate[]
  sessions: WorkoutSession[]
  activeWorkout: ActiveWorkout | null
  settings: AppSettings
  initialized: boolean
}

export type MetricType = 'maxWeight' | 'estimated1RM' | 'volume'

export type TabId = 'training' | 'stats' | 'library'

export interface PersonalRecordHit {
  exerciseId: string
  exerciseName: string
  label: string
  value: string
  delta?: string
}

export interface WorkoutSummary {
  sessionName: string
  totalSets: number
  totalVolume: number
  exerciseCount: number
  newRecords: PersonalRecordHit[]
}

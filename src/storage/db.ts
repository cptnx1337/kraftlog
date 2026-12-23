import { createInitialSeedState } from '../data/seedData'
import type { AppStateData, WeightStep } from '../types/workout'

const DB_NAME = 'kraftlog-offline-db'
const DB_VERSION = 1
const STORE_NAME = 'state'
const ROOT_KEY = 'app_state'
const LS_KEY = 'kraftlog_state_v1'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB nicht verfügbar'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB Fehler'))
  })
}

async function readFromIdb(): Promise<AppStateData | null> {
  try {
    const db = await openDatabase()
    return await new Promise<AppStateData | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const req = store.get(ROOT_KEY)
      req.onsuccess = () => resolve((req.result as AppStateData | undefined) ?? null)
      req.onerror = () => reject(req.error)
      tx.oncomplete = () => db.close()
    })
  } catch {
    return null
  }
}

async function writeToIdb(state: AppStateData): Promise<void> {
  try {
    const db = await openDatabase()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      store.put(state, ROOT_KEY)
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onerror = () => {
        db.close()
        reject(tx.error)
      }
    })
  } catch {
    // Fallback mirror in localStorage remains active
  }
}

function readFromLocalStorage(): AppStateData | null {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AppStateData
  } catch {
    return null
  }
}

function writeToLocalStorage(state: AppStateData): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors when IndexedDB handles large datasets
  }
}

export function loadCachedAppStateSync(): AppStateData | null {
  const cached = readFromLocalStorage()
  if (cached && cached.initialized) {
    return normalizeState(cached)
  }
  return null
}

function normalizeState(raw: Partial<AppStateData>): AppStateData {
  const step = raw.settings?.weightStep
  const validStep: WeightStep = step === 1.25 || step === 2.5 || step === 5 ? step : 2.5
  return {
    version: 1,
    exercises: Array.isArray(raw.exercises) ? raw.exercises : [],
    templates: Array.isArray(raw.templates) ? raw.templates : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    activeWorkout: raw.activeWorkout ?? null,
    settings: {
      weightStep: validStep,
    },
    initialized: true,
  }
}

export async function loadAppState(): Promise<AppStateData> {
  const idbState = await readFromIdb()
  if (idbState && idbState.initialized) {
    const normalized = normalizeState(idbState)
    writeToLocalStorage(normalized)
    return normalized
  }

  const lsState = readFromLocalStorage()
  if (lsState && lsState.initialized) {
    const normalized = normalizeState(lsState)
    await writeToIdb(normalized)
    return normalized
  }

  const seeded = createInitialSeedState()
  await saveAppState(seeded)
  return seeded
}

export async function saveAppState(state: AppStateData): Promise<void> {
  writeToLocalStorage(state)
  await writeToIdb(state)
}

export function hasSeedData(state: AppStateData): boolean {
  return (
    state.sessions.some((s) => s.isSeed) ||
    state.templates.some((t) => t.isSeed) ||
    state.exercises.some((e) => e.isSeed)
  )
}

export function stripSeedSessionsOnly(state: AppStateData): AppStateData {
  return {
    ...state,
    sessions: state.sessions.filter((s) => !s.isSeed),
  }
}

export function stripAllSeedData(state: AppStateData): AppStateData {
  const remainingExercises = state.exercises.filter((e) => !e.isSeed)
  const validExerciseIds = new Set(remainingExercises.map((e) => e.id))

  const remainingTemplates = state.templates
    .filter((t) => !t.isSeed)
    .map((t) => ({
      ...t,
      exercises: t.exercises.filter((item) => validExerciseIds.has(item.exerciseId)),
    }))

  const remainingSessions = state.sessions.filter((s) => !s.isSeed)

  const activeWorkout = state.activeWorkout
    ? {
        ...state.activeWorkout,
        exercises: state.activeWorkout.exercises.filter((ex) => validExerciseIds.has(ex.exerciseId)),
      }
    : null

  return {
    ...state,
    exercises: remainingExercises,
    templates: remainingTemplates,
    sessions: remainingSessions,
    activeWorkout: activeWorkout && activeWorkout.exercises.length > 0 ? activeWorkout : null,
  }
}

export function exportBackupJson(state: AppStateData): string {
  const payload = {
    app: 'KraftLog',
    exportedAt: new Date().toISOString(),
    version: 1,
    data: {
      exercises: state.exercises,
      templates: state.templates,
      sessions: state.sessions,
      settings: state.settings,
    },
  }
  return JSON.stringify(payload, null, 2)
}

export function parseBackupJson(
  raw: string
): { ok: true; data: AppStateData; counts: { exercises: number; templates: number; sessions: number } } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const source = (parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed) as Record<string, unknown>

    if (
      !Array.isArray(source.exercises) ||
      !Array.isArray(source.templates) ||
      !Array.isArray(source.sessions)
    ) {
      return {
        ok: false,
        error: 'Ungültiges Backup-Format: Übungen, Vorlagen oder Einheiten fehlen.',
      }
    }

    const normalized = normalizeState({
      version: 1,
      exercises: source.exercises as AppStateData['exercises'],
      templates: source.templates as AppStateData['templates'],
      sessions: source.sessions as AppStateData['sessions'],
      activeWorkout: null,
      settings: (source.settings as AppStateData['settings']) ?? { weightStep: 2.5 },
      initialized: true,
    })

    return {
      ok: true,
      data: normalized,
      counts: {
        exercises: normalized.exercises.length,
        templates: normalized.templates.length,
        sessions: normalized.sessions.length,
      },
    }
  } catch {
    return {
      ok: false,
      error: 'Die JSON-Datei konnte nicht gelesen werden.',
    }
  }
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

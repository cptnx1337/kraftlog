import type { AppStateData, Exercise, WorkoutSession, WorkoutTemplate } from '../types/workout'

function daysAgoIso(daysAgo: number, hour = 17, minute = 30): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export function createSeedExercises(): Exercise[] {
  return [
    {
      id: 'ex-bench',
      name: 'Brustpresse',
      schematic: 'bench_press',
      note: 'Sitzstufe 4, neutraler Griff',
      isSeed: true,
    },
    {
      id: 'ex-lat',
      name: 'Latzug',
      schematic: 'lat_pulldown',
      note: 'Breiter Griff, Polster Stufe 3',
      isSeed: true,
    },
    {
      id: 'ex-incline',
      name: 'Schrägbankdrücken',
      schematic: 'incline_bench',
      note: 'Lehne 30°, Kurzhanteln',
      isSeed: true,
    },
    {
      id: 'ex-row',
      name: 'Rudern am Kabel',
      schematic: 'cable_row',
      note: 'Enger Parallelgriff, aufrecht',
      isSeed: true,
    },
    {
      id: 'ex-shoulder',
      name: 'Schulterdrücken',
      schematic: 'shoulder_press',
      note: 'Sitzstufe 3, volle Kontrolle',
      isSeed: true,
    },
    {
      id: 'ex-lateral',
      name: 'Seitheben',
      schematic: 'lateral_raise',
      note: 'Leicht nach vorn gelehnt',
      isSeed: true,
    },
    {
      id: 'ex-bicep',
      name: 'Bizeps-Curl',
      schematic: 'bicep_curl',
      note: 'SZ-Stange, Ellbogen fixiert',
      isSeed: true,
    },
    {
      id: 'ex-tricep',
      name: 'Trizepsdrücken',
      schematic: 'tricep_pushdown',
      note: 'Seilgriff, Kabel oben',
      isSeed: true,
    },
    {
      id: 'ex-squat',
      name: 'Kniebeuge',
      schematic: 'squat',
      note: 'Sicherheitsablage Stufe 6',
      isSeed: true,
    },
    {
      id: 'ex-legpress',
      name: 'Beinpresse 45°',
      schematic: 'leg_press',
      note: 'Füße mittig, schulterbreit',
      isSeed: true,
    },
    {
      id: 'ex-legcurl',
      name: 'Beinbeuger sitzend',
      schematic: 'leg_curl',
      note: 'Lehne Stufe 3, Rolle tief',
      isSeed: true,
    },
    {
      id: 'ex-legext',
      name: 'Beinstrecker',
      schematic: 'leg_extension',
      note: 'Sitzstufe 4, kurze Pause oben',
      isSeed: true,
    },
    {
      id: 'ex-calf',
      name: 'Wadenheben stehend',
      schematic: 'calf_raise',
      note: '2 Sek. Dehnung unten',
      isSeed: true,
    },
    {
      id: 'ex-core',
      name: 'Bauch-Crunch am Kabel',
      schematic: 'core_crunch',
      note: 'Seilgriff, kniend',
      isSeed: true,
    },
  ]
}

export function createSeedTemplates(): WorkoutTemplate[] {
  return [
    {
      id: 'tpl-upper',
      name: 'Oberkörper',
      isSeed: true,
      exercises: [
        { exerciseId: 'ex-bench', defaultSets: 3 },
        { exerciseId: 'ex-lat', defaultSets: 3 },
        { exerciseId: 'ex-incline', defaultSets: 3 },
        { exerciseId: 'ex-row', defaultSets: 3 },
        { exerciseId: 'ex-lateral', defaultSets: 3 },
        { exerciseId: 'ex-tricep', defaultSets: 3 },
      ],
    },
    {
      id: 'tpl-lower',
      name: 'Beine',
      isSeed: true,
      exercises: [
        { exerciseId: 'ex-squat', defaultSets: 3 },
        { exerciseId: 'ex-legpress', defaultSets: 3 },
        { exerciseId: 'ex-legcurl', defaultSets: 3 },
        { exerciseId: 'ex-legext', defaultSets: 3 },
        { exerciseId: 'ex-calf', defaultSets: 3 },
        { exerciseId: 'ex-core', defaultSets: 3 },
      ],
    },
  ]
}

export function createSeedSessions(): WorkoutSession[] {
  const d1 = daysAgoIso(22, 18, 5)
  const d2 = daysAgoIso(18, 17, 45)
  const d3 = daysAgoIso(14, 18, 20)
  const d4 = daysAgoIso(9, 17, 50)
  const d5 = daysAgoIso(4, 18, 10)

  return [
    {
      id: 'seed-sess-1',
      templateId: 'tpl-upper',
      name: 'Oberkörper',
      date: d1,
      completedAt: d1,
      isSeed: true,
      exercises: [
        {
          id: 'ss1-1',
          exerciseId: 'ex-bench',
          sets: [
            { id: 'ss1-1-1', weight: 57.5, reps: 10, completed: true },
            { id: 'ss1-1-2', weight: 57.5, reps: 9, completed: true },
            { id: 'ss1-1-3', weight: 57.5, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss1-2',
          exerciseId: 'ex-lat',
          sets: [
            { id: 'ss1-2-1', weight: 55, reps: 10, completed: true },
            { id: 'ss1-2-2', weight: 55, reps: 9, completed: true },
            { id: 'ss1-2-3', weight: 55, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss1-3',
          exerciseId: 'ex-incline',
          sets: [
            { id: 'ss1-3-1', weight: 22.5, reps: 10, completed: true },
            { id: 'ss1-3-2', weight: 22.5, reps: 9, completed: true },
            { id: 'ss1-3-3', weight: 22.5, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss1-4',
          exerciseId: 'ex-row',
          sets: [
            { id: 'ss1-4-1', weight: 50, reps: 12, completed: true },
            { id: 'ss1-4-2', weight: 50, reps: 11, completed: true },
            { id: 'ss1-4-3', weight: 50, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss1-5',
          exerciseId: 'ex-lateral',
          sets: [
            { id: 'ss1-5-1', weight: 10, reps: 14, completed: true },
            { id: 'ss1-5-2', weight: 10, reps: 13, completed: true },
            { id: 'ss1-5-3', weight: 10, reps: 12, completed: true },
          ],
        },
        {
          id: 'ss1-6',
          exerciseId: 'ex-tricep',
          sets: [
            { id: 'ss1-6-1', weight: 25, reps: 12, completed: true },
            { id: 'ss1-6-2', weight: 25, reps: 11, completed: true },
            { id: 'ss1-6-3', weight: 25, reps: 10, completed: true },
          ],
        },
      ],
    },
    {
      id: 'seed-sess-2',
      templateId: 'tpl-lower',
      name: 'Beine',
      date: d2,
      completedAt: d2,
      isSeed: true,
      exercises: [
        {
          id: 'ss2-1',
          exerciseId: 'ex-squat',
          sets: [
            { id: 'ss2-1-1', weight: 75, reps: 8, completed: true },
            { id: 'ss2-1-2', weight: 75, reps: 8, completed: true },
            { id: 'ss2-1-3', weight: 75, reps: 7, completed: true },
          ],
        },
        {
          id: 'ss2-2',
          exerciseId: 'ex-legpress',
          sets: [
            { id: 'ss2-2-1', weight: 140, reps: 12, completed: true },
            { id: 'ss2-2-2', weight: 140, reps: 11, completed: true },
            { id: 'ss2-2-3', weight: 140, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss2-3',
          exerciseId: 'ex-legcurl',
          sets: [
            { id: 'ss2-3-1', weight: 45, reps: 12, completed: true },
            { id: 'ss2-3-2', weight: 45, reps: 11, completed: true },
            { id: 'ss2-3-3', weight: 45, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss2-4',
          exerciseId: 'ex-legext',
          sets: [
            { id: 'ss2-4-1', weight: 50, reps: 12, completed: true },
            { id: 'ss2-4-2', weight: 50, reps: 12, completed: true },
            { id: 'ss2-4-3', weight: 50, reps: 11, completed: true },
          ],
        },
        {
          id: 'ss2-5',
          exerciseId: 'ex-calf',
          sets: [
            { id: 'ss2-5-1', weight: 65, reps: 14, completed: true },
            { id: 'ss2-5-2', weight: 65, reps: 13, completed: true },
            { id: 'ss2-5-3', weight: 65, reps: 12, completed: true },
          ],
        },
        {
          id: 'ss2-6',
          exerciseId: 'ex-core',
          sets: [
            { id: 'ss2-6-1', weight: 32.5, reps: 15, completed: true },
            { id: 'ss2-6-2', weight: 32.5, reps: 14, completed: true },
            { id: 'ss2-6-3', weight: 32.5, reps: 13, completed: true },
          ],
        },
      ],
    },
    {
      id: 'seed-sess-3',
      templateId: 'tpl-upper',
      name: 'Oberkörper',
      date: d3,
      completedAt: d3,
      isSeed: true,
      exercises: [
        {
          id: 'ss3-1',
          exerciseId: 'ex-bench',
          sets: [
            { id: 'ss3-1-1', weight: 60, reps: 10, completed: true },
            { id: 'ss3-1-2', weight: 60, reps: 9, completed: true },
            { id: 'ss3-1-3', weight: 60, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss3-2',
          exerciseId: 'ex-lat',
          sets: [
            { id: 'ss3-2-1', weight: 57.5, reps: 10, completed: true },
            { id: 'ss3-2-2', weight: 57.5, reps: 9, completed: true },
            { id: 'ss3-2-3', weight: 57.5, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss3-3',
          exerciseId: 'ex-incline',
          sets: [
            { id: 'ss3-3-1', weight: 22.5, reps: 11, completed: true },
            { id: 'ss3-3-2', weight: 22.5, reps: 10, completed: true },
            { id: 'ss3-3-3', weight: 22.5, reps: 9, completed: true },
          ],
        },
        {
          id: 'ss3-4',
          exerciseId: 'ex-row',
          sets: [
            { id: 'ss3-4-1', weight: 52.5, reps: 11, completed: true },
            { id: 'ss3-4-2', weight: 52.5, reps: 10, completed: true },
            { id: 'ss3-4-3', weight: 52.5, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss3-5',
          exerciseId: 'ex-lateral',
          sets: [
            { id: 'ss3-5-1', weight: 10, reps: 15, completed: true },
            { id: 'ss3-5-2', weight: 10, reps: 14, completed: true },
            { id: 'ss3-5-3', weight: 10, reps: 13, completed: true },
          ],
        },
        {
          id: 'ss3-6',
          exerciseId: 'ex-tricep',
          sets: [
            { id: 'ss3-6-1', weight: 27.5, reps: 11, completed: true },
            { id: 'ss3-6-2', weight: 27.5, reps: 10, completed: true },
            { id: 'ss3-6-3', weight: 27.5, reps: 9, completed: true },
          ],
        },
      ],
    },
    {
      id: 'seed-sess-4',
      templateId: 'tpl-lower',
      name: 'Beine',
      date: d4,
      completedAt: d4,
      isSeed: true,
      exercises: [
        {
          id: 'ss4-1',
          exerciseId: 'ex-squat',
          sets: [
            { id: 'ss4-1-1', weight: 80, reps: 8, completed: true },
            { id: 'ss4-1-2', weight: 80, reps: 8, completed: true },
            { id: 'ss4-1-3', weight: 80, reps: 7, completed: true },
          ],
        },
        {
          id: 'ss4-2',
          exerciseId: 'ex-legpress',
          sets: [
            { id: 'ss4-2-1', weight: 150, reps: 11, completed: true },
            { id: 'ss4-2-2', weight: 150, reps: 11, completed: true },
            { id: 'ss4-2-3', weight: 150, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss4-3',
          exerciseId: 'ex-legcurl',
          sets: [
            { id: 'ss4-3-1', weight: 47.5, reps: 11, completed: true },
            { id: 'ss4-3-2', weight: 47.5, reps: 10, completed: true },
            { id: 'ss4-3-3', weight: 47.5, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss4-4',
          exerciseId: 'ex-legext',
          sets: [
            { id: 'ss4-4-1', weight: 55, reps: 12, completed: true },
            { id: 'ss4-4-2', weight: 55, reps: 11, completed: true },
            { id: 'ss4-4-3', weight: 55, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss4-5',
          exerciseId: 'ex-calf',
          sets: [
            { id: 'ss4-5-1', weight: 70, reps: 14, completed: true },
            { id: 'ss4-5-2', weight: 70, reps: 13, completed: true },
            { id: 'ss4-5-3', weight: 70, reps: 13, completed: true },
          ],
        },
        {
          id: 'ss4-6',
          exerciseId: 'ex-core',
          sets: [
            { id: 'ss4-6-1', weight: 35, reps: 15, completed: true },
            { id: 'ss4-6-2', weight: 35, reps: 14, completed: true },
            { id: 'ss4-6-3', weight: 35, reps: 14, completed: true },
          ],
        },
      ],
    },
    {
      id: 'seed-sess-5',
      templateId: 'tpl-upper',
      name: 'Oberkörper',
      date: d5,
      completedAt: d5,
      isSeed: true,
      exercises: [
        {
          id: 'ss5-1',
          exerciseId: 'ex-bench',
          sets: [
            { id: 'ss5-1-1', weight: 62.5, reps: 10, completed: true },
            { id: 'ss5-1-2', weight: 62.5, reps: 9, completed: true },
            { id: 'ss5-1-3', weight: 62.5, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss5-2',
          exerciseId: 'ex-lat',
          sets: [
            { id: 'ss5-2-1', weight: 60, reps: 10, completed: true },
            { id: 'ss5-2-2', weight: 60, reps: 9, completed: true },
            { id: 'ss5-2-3', weight: 60, reps: 9, completed: true },
          ],
        },
        {
          id: 'ss5-3',
          exerciseId: 'ex-incline',
          sets: [
            { id: 'ss5-3-1', weight: 25, reps: 10, completed: true },
            { id: 'ss5-3-2', weight: 25, reps: 9, completed: true },
            { id: 'ss5-3-3', weight: 25, reps: 8, completed: true },
          ],
        },
        {
          id: 'ss5-4',
          exerciseId: 'ex-row',
          sets: [
            { id: 'ss5-4-1', weight: 55, reps: 11, completed: true },
            { id: 'ss5-4-2', weight: 55, reps: 10, completed: true },
            { id: 'ss5-4-3', weight: 55, reps: 9, completed: true },
          ],
        },
        {
          id: 'ss5-5',
          exerciseId: 'ex-lateral',
          sets: [
            { id: 'ss5-5-1', weight: 12.5, reps: 12, completed: true },
            { id: 'ss5-5-2', weight: 12.5, reps: 11, completed: true },
            { id: 'ss5-5-3', weight: 12.5, reps: 10, completed: true },
          ],
        },
        {
          id: 'ss5-6',
          exerciseId: 'ex-tricep',
          sets: [
            { id: 'ss5-6-1', weight: 27.5, reps: 12, completed: true },
            { id: 'ss5-6-2', weight: 27.5, reps: 11, completed: true },
            { id: 'ss5-6-3', weight: 27.5, reps: 11, completed: true },
          ],
        },
      ],
    },
  ]
}

export function createInitialSeedState(): AppStateData {
  return {
    version: 1,
    exercises: createSeedExercises(),
    templates: createSeedTemplates(),
    sessions: createSeedSessions(),
    activeWorkout: null,
    settings: {
      weightStep: 2.5,
    },
    initialized: true,
  }
}

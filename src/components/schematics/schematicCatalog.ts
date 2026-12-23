import type { SchematicId } from '../../types/workout'

export interface SchematicMeta {
  id: SchematicId
  label: string
  shortLabel: string
  category: 'Brust' | 'Rücken' | 'Schultern' | 'Arme' | 'Beine' | 'Core'
}

export const SCHEMATIC_LIBRARY: SchematicMeta[] = [
  { id: 'bench_press', label: 'Bankdrücken / Brustpresse', shortLabel: 'Brust', category: 'Brust' },
  { id: 'incline_bench', label: 'Schrägbankdrücken', shortLabel: 'Schräg', category: 'Brust' },
  { id: 'chest_fly', label: 'Butterfly / Fliegende', shortLabel: 'Butterfly', category: 'Brust' },
  { id: 'lat_pulldown', label: 'Latzug / Klimmzug', shortLabel: 'Latzug', category: 'Rücken' },
  { id: 'cable_row', label: 'Rudern am Kabel / Gerät', shortLabel: 'Rudern', category: 'Rücken' },
  { id: 'shoulder_press', label: 'Schulterdrücken', shortLabel: 'Schulter', category: 'Schultern' },
  { id: 'lateral_raise', label: 'Seitheben', shortLabel: 'Seitheben', category: 'Schultern' },
  { id: 'bicep_curl', label: 'Bizeps-Curl', shortLabel: 'Bizeps', category: 'Arme' },
  { id: 'tricep_pushdown', label: 'Trizepsdrücken', shortLabel: 'Trizeps', category: 'Arme' },
  { id: 'squat', label: 'Kniebeuge', shortLabel: 'Kniebeuge', category: 'Beine' },
  { id: 'leg_press', label: 'Beinpresse', shortLabel: 'Beinpresse', category: 'Beine' },
  { id: 'romanian_deadlift', label: 'Kreuzheben / RDL', shortLabel: 'Kreuzheben', category: 'Beine' },
  { id: 'leg_curl', label: 'Beinbeuger', shortLabel: 'Beuger', category: 'Beine' },
  { id: 'leg_extension', label: 'Beinstrecker', shortLabel: 'Strecker', category: 'Beine' },
  { id: 'calf_raise', label: 'Wadenheben', shortLabel: 'Waden', category: 'Beine' },
  { id: 'core_crunch', label: 'Core / Bauch', shortLabel: 'Bauch', category: 'Core' },
]

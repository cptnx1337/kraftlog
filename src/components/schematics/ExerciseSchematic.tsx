import type { ReactNode } from 'react'
import type { SchematicId } from '../../types/workout'

interface ExerciseSchematicProps {
  type: SchematicId
  size?: number
  className?: string
}

const FRAME = '#5E6B80'
const PAD = '#1E2634'
const INK = '#E6ECF5'
const ACCENT = '#2DD4BF'

function renderGraphic(type: SchematicId): ReactNode {
  switch (type) {
    case 'bench_press':
      return (
        <>
          {/* Flat bench & rack */}
          <line x1="10" y1="50" x2="54" y2="50" stroke={FRAME} strokeWidth="2" />
          <line x1="16" y1="42" x2="16" y2="50" stroke={FRAME} strokeWidth="2" />
          <line x1="48" y1="42" x2="48" y2="50" stroke={FRAME} strokeWidth="2" />
          <rect x="13" y="38" width="38" height="5" rx="2.5" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          {/* Barbell */}
          <line x1="11" y1="22" x2="53" y2="22" stroke={INK} strokeWidth="2.2" />
          <rect x="14" y="15" width="4.5" height="14" rx="1.5" fill={PAD} stroke={INK} strokeWidth="1.8" />
          <rect x="45.5" y="15" width="4.5" height="14" rx="1.5" fill={PAD} stroke={INK} strokeWidth="1.8" />
          {/* Upward press vector */}
          <path d="M32 34V11M27.5 15.5L32 11L36.5 15.5" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'incline_bench':
      return (
        <>
          {/* Base & inclined bench */}
          <line x1="10" y1="52" x2="54" y2="52" stroke={FRAME} strokeWidth="2" />
          <line x1="20" y1="42" x2="20" y2="52" stroke={FRAME} strokeWidth="2" />
          <line x1="44" y1="47" x2="44" y2="52" stroke={FRAME} strokeWidth="2" />
          {/* Inclined backrest & seat */}
          <path d="M16 32L34 45L48 45" stroke={FRAME} strokeWidth="4" />
          <path d="M16 32L34 45L48 45" stroke={INK} strokeWidth="1.5" strokeOpacity="0.65" />
          {/* Barbell/Dumbbells pressed up */}
          <line x1="21" y1="19" x2="45" y2="19" stroke={INK} strokeWidth="2.2" />
          <rect x="23" y="14" width="4" height="10" rx="1.2" fill={PAD} stroke={INK} strokeWidth="1.8" />
          <rect x="39" y="14" width="4" height="10" rx="1.2" fill={PAD} stroke={INK} strokeWidth="1.8" />
          {/* Upward arrow */}
          <path d="M33 34V10M29 14L33 10L37 14" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'chest_fly':
      return (
        <>
          {/* Center machine pillar & seat */}
          <rect x="28" y="14" width="8" height="36" rx="3" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="16" y1="50" x2="48" y2="50" stroke={FRAME} strokeWidth="2" />
          {/* Fly arms */}
          <path d="M14 20V35" stroke={INK} strokeWidth="2.4" />
          <path d="M50 20V35" stroke={INK} strokeWidth="2.4" />
          <path d="M28 19C20 19 14 21 14 27" stroke={FRAME} strokeWidth="1.8" />
          <path d="M36 19C44 19 50 21 50 27" stroke={FRAME} strokeWidth="1.8" />
          {/* Inward squeeze arrows */}
          <path d="M17 31C20 34 23 35 26 35" stroke={ACCENT} strokeWidth="2" />
          <path d="M23.5 32.5L26 35L23.5 37.5" stroke={ACCENT} strokeWidth="2" />
          <path d="M47 31C44 34 41 35 38 35" stroke={ACCENT} strokeWidth="2" />
          <path d="M40.5 32.5L38 35L40.5 37.5" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'lat_pulldown':
      return (
        <>
          {/* Pulley tower top */}
          <line x1="14" y1="11" x2="50" y2="11" stroke={FRAME} strokeWidth="2.2" />
          <circle cx="32" cy="14" r="3" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="32" y1="17" x2="32" y2="25" stroke={FRAME} strokeWidth="1.8" strokeDasharray="2 2" />
          {/* Wide curved lat bar */}
          <path d="M13 30L19 25H45L51 30" stroke={INK} strokeWidth="2.3" />
          {/* Seat & knee pad */}
          <rect x="22" y="47" width="20" height="4" rx="2" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="25" y1="41" x2="39" y2="41" stroke={FRAME} strokeWidth="2.2" />
          {/* Downward pull arrow */}
          <path d="M32 29V41M28 37L32 41L36 37" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'cable_row':
      return (
        <>
          {/* Cable stack tower on left */}
          <rect x="10" y="13" width="11" height="37" rx="2.5" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="13" y1="21" x2="18" y2="21" stroke={FRAME} strokeWidth="1.6" />
          <line x1="13" y1="27" x2="18" y2="27" stroke={FRAME} strokeWidth="1.6" />
          <line x1="13" y1="33" x2="18" y2="33" stroke={FRAME} strokeWidth="1.6" />
          {/* Floor & bench */}
          <line x1="10" y1="50" x2="54" y2="50" stroke={FRAME} strokeWidth="2" />
          <rect x="33" y="42" width="18" height="4.5" rx="2" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="26" y1="44" x2="29" y2="50" stroke={FRAME} strokeWidth="2" />
          {/* Horizontal cable & handle */}
          <line x1="21" y1="30" x2="35" y2="30" stroke={INK} strokeWidth="2" />
          <path d="M35 25V35" stroke={INK} strokeWidth="2.5" />
          {/* Pull-back arrow */}
          <path d="M39 30H52M48 26L52 30L48 34" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'shoulder_press':
      return (
        <>
          {/* Upright bench */}
          <line x1="16" y1="52" x2="48" y2="52" stroke={FRAME} strokeWidth="2" />
          <rect x="29" y="29" width="6" height="20" rx="2.5" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <rect x="22" y="45" width="20" height="4.5" rx="2" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          {/* Overhead handles / bar */}
          <line x1="14" y1="24" x2="24" y2="24" stroke={INK} strokeWidth="2.4" />
          <line x1="40" y1="24" x2="50" y2="24" stroke={INK} strokeWidth="2.4" />
          <rect x="13" y="20" width="3.5" height="8" rx="1" fill={PAD} stroke={INK} strokeWidth="1.6" />
          <rect x="47.5" y="20" width="3.5" height="8" rx="1" fill={PAD} stroke={INK} strokeWidth="1.6" />
          {/* Twin upward arrows */}
          <path d="M19 20V11M16 14L19 11L22 14" stroke={ACCENT} strokeWidth="2" />
          <path d="M45 20V11M42 14L45 11L48 14" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'lateral_raise':
      return (
        <>
          {/* Minimal torso figure */}
          <circle cx="32" cy="16" r="4.5" fill={PAD} stroke={FRAME} strokeWidth="1.9" />
          <path d="M25 25H39L37 46H27L25 25Z" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          {/* Raised arms + dumbbells */}
          <line x1="25" y1="27" x2="13" y2="29" stroke={INK} strokeWidth="2.2" />
          <line x1="39" y1="27" x2="51" y2="29" stroke={INK} strokeWidth="2.2" />
          <line x1="12" y1="25" x2="12" y2="33" stroke={INK} strokeWidth="2.8" />
          <line x1="52" y1="25" x2="52" y2="33" stroke={INK} strokeWidth="2.8" />
          {/* Curved outward lift arrows */}
          <path d="M16 42C13 39 11 36 11 33" stroke={ACCENT} strokeWidth="2" />
          <path d="M48 42C51 39 53 36 53 33" stroke={ACCENT} strokeWidth="2" />
          <path d="M9 36L11 33L14 35.5" stroke={ACCENT} strokeWidth="1.9" />
          <path d="M50 35.5L53 33L55 36" stroke={ACCENT} strokeWidth="1.9" />
        </>
      )

    case 'bicep_curl':
      return (
        <>
          {/* Shoulder pivot & upper arm */}
          <circle cx="22" cy="17" r="3.5" fill={PAD} stroke={FRAME} strokeWidth="1.9" />
          <line x1="22" y1="21" x2="22" y2="41" stroke={FRAME} strokeWidth="2.4" />
          {/* Elbow pivot */}
          <circle cx="22" cy="41" r="2.8" fill={PAD} stroke={INK} strokeWidth="1.8" />
          {/* Forearm & dumbbell */}
          <line x1="24.5" y1="40" x2="43" y2="31" stroke={INK} strokeWidth="2.4" />
          <circle cx="46" cy="29.5" r="4.5" fill={PAD} stroke={INK} strokeWidth="2" />
          {/* Curved curl arc */}
          <path d="M46 43C48 37 46 29 37 21" stroke={ACCENT} strokeWidth="2" />
          <path d="M37 25.5L37 21L41.5 21.5" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'tricep_pushdown':
      return (
        <>
          {/* High cable pulley */}
          <line x1="16" y1="11" x2="48" y2="11" stroke={FRAME} strokeWidth="2.2" />
          <circle cx="32" cy="14" r="3" fill={PAD} stroke={FRAME} strokeWidth="1.8" />
          <line x1="32" y1="17" x2="32" y2="28" stroke={FRAME} strokeWidth="1.8" strokeDasharray="2 2" />
          {/* Rope attachment */}
          <path d="M32 28L23 36" stroke={INK} strokeWidth="2.3" />
          <path d="M32 28L41 36" stroke={INK} strokeWidth="2.3" />
          <circle cx="22" cy="37" r="2.4" fill={INK} />
          <circle cx="42" cy="37" r="2.4" fill={INK} />
          {/* Downward extension arrow */}
          <path d="M32 35V51M27.5 46.5L32 51L36.5 46.5" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'squat':
      return (
        <>
          {/* Rack uprights & floor */}
          <line x1="10" y1="53" x2="54" y2="53" stroke={FRAME} strokeWidth="2" />
          <line x1="16" y1="13" x2="16" y2="53" stroke={FRAME} strokeWidth="1.8" />
          <line x1="48" y1="13" x2="48" y2="53" stroke={FRAME} strokeWidth="1.8" />
          {/* Barbell across top */}
          <line x1="9" y1="21" x2="55" y2="21" stroke={INK} strokeWidth="2.3" />
          <rect x="11" y="15" width="4" height="12" rx="1.2" fill={PAD} stroke={INK} strokeWidth="1.7" />
          <rect x="49" y="15" width="4" height="12" rx="1.2" fill={PAD} stroke={INK} strokeWidth="1.7" />
          {/* Vertical squat travel arrows */}
          <path d="M32 27V47" stroke={ACCENT} strokeWidth="2.1" />
          <path d="M28 31L32 27L36 31" stroke={ACCENT} strokeWidth="2" />
          <path d="M28 43L32 47L36 43" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'leg_press':
      return (
        <>
          {/* Base frame & 45-degree rails */}
          <line x1="10" y1="51" x2="54" y2="51" stroke={FRAME} strokeWidth="2" />
          <line x1="22" y1="45" x2="49" y2="18" stroke={FRAME} strokeWidth="2" />
          {/* Reclined seat pad */}
          <path d="M13 33L22 45H31" stroke={FRAME} strokeWidth="3.5" />
          {/* Angled sled footplate */}
          <line x1="36" y1="16" x2="48" y2="28" stroke={INK} strokeWidth="3" />
          <circle cx="48" cy="18" r="4" fill={PAD} stroke={INK} strokeWidth="1.8" />
          {/* Diagonal push arrow */}
          <path d="M26 36L38 24M33 24H38V29" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'romanian_deadlift':
      return (
        <>
          {/* Floor */}
          <line x1="10" y1="52" x2="54" y2="52" stroke={FRAME} strokeWidth="2" />
          {/* Barbell with large bumper plates */}
          <line x1="14" y1="42" x2="50" y2="42" stroke={INK} strokeWidth="2.3" />
          <circle cx="19" cy="42" r="7.5" fill={PAD} stroke={INK} strokeWidth="2" />
          <circle cx="45" cy="42" r="7.5" fill={PAD} stroke={INK} strokeWidth="2" />
          <circle cx="19" cy="42" r="2" fill={FRAME} />
          <circle cx="45" cy="42" r="2" fill={FRAME} />
          {/* Upward pull arrow */}
          <path d="M32 36V14M27.5 18.5L32 14L36.5 18.5" stroke={ACCENT} strokeWidth="2.2" />
        </>
      )

    case 'leg_curl':
      return (
        <>
          {/* Seat & backrest */}
          <line x1="12" y1="52" x2="52" y2="52" stroke={FRAME} strokeWidth="2" />
          <path d="M17 18V36H34" stroke={FRAME} strokeWidth="3.5" />
          {/* Pivot & lever arm */}
          <circle cx="34" cy="36" r="3" fill={PAD} stroke={INK} strokeWidth="1.9" />
          <line x1="36" y1="37" x2="48" y2="44" stroke={INK} strokeWidth="2.3" />
          <circle cx="48" cy="44" r="3.5" fill={PAD} stroke={INK} strokeWidth="2" />
          {/* Downward/back curl arc */}
          <path d="M49 35C48 41 44 46 37 48" stroke={ACCENT} strokeWidth="2.1" />
          <path d="M40.5 45L37 48L41 50" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'leg_extension':
      return (
        <>
          {/* Seat & backrest */}
          <line x1="12" y1="52" x2="52" y2="52" stroke={FRAME} strokeWidth="2" />
          <path d="M17 18V36H34" stroke={FRAME} strokeWidth="3.5" />
          {/* Pivot & shin lever arm */}
          <circle cx="34" cy="36" r="3" fill={PAD} stroke={INK} strokeWidth="1.9" />
          <line x1="34" y1="39" x2="37" y2="49" stroke={INK} strokeWidth="2.3" />
          <circle cx="37" cy="49" r="3.2" fill={PAD} stroke={INK} strokeWidth="2" />
          {/* Upward extension arc */}
          <path d="M42 47C47 43 50 38 50 32" stroke={ACCENT} strokeWidth="2.1" />
          <path d="M47 35L50 32L53 35.5" stroke={ACCENT} strokeWidth="2" />
        </>
      )

    case 'calf_raise':
      return (
        <>
          {/* Raised calf block */}
          <rect x="14" y="44" width="22" height="8" rx="2" fill={PAD} stroke={FRAME} strokeWidth="1.9" />
          <line x1="10" y1="52" x2="54" y2="52" stroke={FRAME} strokeWidth="2" />
          {/* Stylized lower leg & foot poised on edge */}
          <line x1="29" y1="18" x2="29" y2="39" stroke={INK} strokeWidth="2.4" />
          <path d="M29 39L32 43H45" stroke={INK} strokeWidth="2.4" />
          {/* Upward raise arrow */}
          <path d="M45 36V17M41 21L45 17L49 21" stroke={ACCENT} strokeWidth="2.1" />
        </>
      )

    case 'core_crunch':
      return (
        <>
          {/* Mat / floor */}
          <line x1="10" y1="50" x2="54" y2="50" stroke={FRAME} strokeWidth="2" />
          {/* Stylized crunch posture */}
          <circle cx="20" cy="24" r="4" fill={PAD} stroke={INK} strokeWidth="1.9" />
          <path d="M22 29C26 37 31 44 38 44L48 36L51 48" stroke={INK} strokeWidth="2.3" />
          {/* Flexion arc */}
          <path d="M27 19C34 20 38 24 39 31" stroke={ACCENT} strokeWidth="2.1" />
          <path d="M35.5 28L39 31L42 27.5" stroke={ACCENT} strokeWidth="2" />
        </>
      )
  }
}

export function ExerciseSchematic({
  type,
  size = 44,
  className = '',
}: ExerciseSchematicProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {renderGraphic(type)}
    </svg>
  )
}

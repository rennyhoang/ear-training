import { ChromaticIndex, ALL_KEYS } from "@/lib/theory/notes"
import { ChordQuality, getChordQualitiesForTier, getChordNotes } from "@/lib/theory/chords"
import { getScaleNotes, MAJOR_SCALE_INTERVALS, NATURAL_MINOR_INTERVALS } from "@/lib/theory/scales"
import { getProgressionsForDifficulty, ProgressionTemplate } from "@/lib/theory/progressions"

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface ChordQuestion {
  type: "chord"
  root: ChromaticIndex
  quality: ChordQuality
  /** MIDI notes to play */
  midiNotes: number[]
}

export function generateChordQuestion(difficulty: number): ChordQuestion {
  const qualities = getChordQualitiesForTier(difficulty)
  const quality = pick(qualities)
  let root: ChromaticIndex

  if (difficulty <= 3) {
    // Keep root within a playable range
    const roots = [0, 2, 4, 5, 7, 9]
    root = pick(roots)
  } else {
    root = Math.floor(Math.random() * 12)
  }

  const chromaticNotes = getChordNotes(root, quality)
  // Shift to a good octave (C4 or nearby)
  const baseOctave = 4
  const midiNotes = chromaticNotes.map((c) => c + baseOctave * 12)

  return { type: "chord", root, quality, midiNotes }
}

export interface ProgressionQuestion {
  type: "progression"
  tonic: ChromaticIndex
  isMajor: boolean
  degrees: number[]
  qualities: ChordQuality[]
  template: ProgressionTemplate
  /** MIDI notes per chord */
  midiChords: number[][]
}

export function generateProgressionQuestion(difficulty: number): ProgressionQuestion {
  const templates = getProgressionsForDifficulty(difficulty)
  const template = pick(templates)
  const key = pick(ALL_KEYS.filter((k) => k.isMajor === template.isMajor))

  const scale = getScaleNotes(key.tonic, template.isMajor)
  const baseOctave = 3

  const qualities: ChordQuality[] = template.degrees.map((d) => {
    // Determine quality from scale degree
    if (template.isMajor) {
      if (d === 0 || d === 3 || d === 4) return "maj"
      if (d === 1 || d === 5) return "min"
      if (d === 6) return "dim"
      return "maj"
    } else {
      if (d === 0 || d === 3 || d === 4) return "min"
      if (d === 2 || d === 5 || d === 6) return "maj"
      if (d === 1) return "dim"
      return "min"
    }
  })

  const midiChords = template.degrees.map((d, i) => {
    const root = scale[d] + baseOctave * 12
    const intervals = [0, 4, 7] // major triad default
    // Adjust for quality
    if (qualities[i] === "min") intervals[1] = 3
    if (qualities[i] === "dim") { intervals[1] = 3; intervals[2] = 6 }
    return intervals.map((iv) => root + iv)
  })

  return {
    type: "progression",
    tonic: key.tonic,
    isMajor: template.isMajor,
    degrees: template.degrees,
    qualities,
    template,
    midiChords,
  }
}

export interface MelodyQuestion {
  type: "melody"
  tonic: ChromaticIndex
  isMajor: boolean
  /** MIDI notes of the melody */
  midiNotes: number[]
  /** Scale degrees (0-indexed) */
  scaleDegrees: number[]
}

export function generateMelodyQuestion(difficulty: number): MelodyQuestion {
  const key = pick(ALL_KEYS)
  const scale = getScaleNotes(key.tonic, key.isMajor)
  const useChromatic = difficulty >= 4

  let numNotes: number
  if (difficulty <= 1) numNotes = 3
  else if (difficulty <= 2) numNotes = 4
  else if (difficulty <= 3) numNotes = 5
  else numNotes = 6 + Math.floor(Math.random() * 3)

  const baseOctave = 4
  const degrees: number[] = []
  const midiNotes: number[] = []

  let prevMidi: number | null = null
  for (let i = 0; i < numNotes; i++) {
    let degree: number
    if (useChromatic && Math.random() < 0.2) {
      // Chromatic passing tone
      if (prevMidi) {
        if (prevMidi + 1 <= baseOctave * 12 + 11) degree = -1 // flag
        degree = Math.floor(Math.random() * 7)
      } else {
        degree = Math.floor(Math.random() * 7)
      }
      const chromaticNote: number = prevMidi
        ? prevMidi + (Math.random() < 0.5 ? 1 : -1)
        : scale[degree] + baseOctave * 12
      midiNotes.push(chromaticNote)
      degrees.push(-1)
      prevMidi = chromaticNote
    } else {
      degree = Math.floor(Math.random() * 7)
      const octave = baseOctave + (Math.random() < 0.2 ? 1 : 0)
      let note = scale[degree] + octave * 12
      if (prevMidi && Math.abs(note - prevMidi) > 12) {
        // Keep melody within reasonable range
        if (note > prevMidi + 12) note -= 12
        else if (note < prevMidi - 12) note += 12
      }
      midiNotes.push(note)
      degrees.push(degree)
      prevMidi = note
    }
  }

  return {
    type: "melody",
    tonic: key.tonic,
    isMajor: key.isMajor,
    midiNotes,
    scaleDegrees: degrees,
  }
}

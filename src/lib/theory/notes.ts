export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const
export const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const
export type NoteName = (typeof NOTE_NAMES)[number] | (typeof FLAT_NAMES)[number]

/** Chromatic index: C=0, C#=1, ... B=11 */
export type ChromaticIndex = number

const SHARP_FOR_FLAT: Record<string, (typeof NOTE_NAMES)[number]> = {
  Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#",
}

export function noteNameToChromatic(name: NoteName): ChromaticIndex {
  return NOTE_NAMES.indexOf(SHARP_FOR_FLAT[name] ?? name)
}

export function chromaticToNoteName(index: ChromaticIndex, preferFlats = false): NoteName {
  if (!preferFlats) return NOTE_NAMES[((index % 12) + 12) % 12]
  return FLAT_NAMES[((index % 12) + 12) % 12]
}

/** MIDI note: A4 = 69 */
export interface MidiNote {
  midi: number
  name: NoteName
  octave: number
}

export function midiToNote(midi: number, preferFlats = false): MidiNote {
  const octave = Math.floor(midi / 12) - 1
  return {
    midi,
    name: chromaticToNoteName(midi % 12, preferFlats),
    octave,
  }
}

export function noteToMidi(name: NoteName, octave: number): number {
  return noteNameToChromatic(name) + (octave + 1) * 12
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export const ALL_KEYS: { name: string; tonic: ChromaticIndex; isMajor: boolean }[] = [
  { name: "C", tonic: 0, isMajor: true },
  { name: "G", tonic: 7, isMajor: true },
  { name: "D", tonic: 2, isMajor: true },
  { name: "A", tonic: 9, isMajor: true },
  { name: "E", tonic: 4, isMajor: true },
  { name: "B", tonic: 11, isMajor: true },
  { name: "F#", tonic: 6, isMajor: true },
  { name: "F", tonic: 5, isMajor: true },
  { name: "Bb", tonic: 10, isMajor: true },
  { name: "Eb", tonic: 3, isMajor: true },
  { name: "Ab", tonic: 8, isMajor: true },
  { name: "Db", tonic: 1, isMajor: true },
  { name: "A", tonic: 9, isMajor: false },
  { name: "E", tonic: 4, isMajor: false },
  { name: "B", tonic: 11, isMajor: false },
  { name: "F#", tonic: 6, isMajor: false },
  { name: "C#", tonic: 1, isMajor: false },
  { name: "D", tonic: 2, isMajor: false },
  { name: "G", tonic: 7, isMajor: false },
  { name: "C", tonic: 0, isMajor: false },
  { name: "F", tonic: 5, isMajor: false },
  { name: "Bb", tonic: 10, isMajor: false },
  { name: "Eb", tonic: 3, isMajor: false },
  { name: "Ab", tonic: 8, isMajor: false },
]

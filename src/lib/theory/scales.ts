import { ChromaticIndex } from "./notes"

/** Major scale interval pattern: whole, whole, half, whole, whole, whole, half */
export const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11]
/** Natural minor scale interval pattern */
export const NATURAL_MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10]

export function getScaleNotes(tonic: ChromaticIndex, isMajor: boolean): number[] {
  const intervals = isMajor ? MAJOR_SCALE_INTERVALS : NATURAL_MINOR_INTERVALS
  return intervals.map((i) => ((tonic + i) % 12 + 12) % 12)
}

export function getTriadForScaleDegree(tonic: ChromaticIndex, isMajor: boolean, degree: number): number[] {
  const scale = getScaleNotes(tonic, isMajor)
  // Diatonic triad: root, 3rd, 5th
  const root = scale[degree % 7]
  const third = scale[(degree + 2) % 7]
  const fifth = scale[(degree + 4) % 7]
  return [root, third, fifth]
}

/** Returns the roman numeral for a scale degree */
export function romanNumeral(degree: number, isMajor: boolean): string {
  const numerals = isMajor
    ? ["I", "ii", "iii", "IV", "V", "vi", "vii°"]
    : ["i", "ii°", "III", "iv", "v", "VI", "VII"]
  return nominals[degree % 7]
}

const nominals = ["I", "II", "III", "IV", "V", "VI", "VII"]

export function romanNumeralWithCase(degree: number, chordType: "maj" | "min" | "dim" | "aug"): string {
  const base = nominals[degree % 7]
  if (chordType === "min") return base.toLowerCase()
  if (chordType === "dim") return base.toLowerCase() + "°"
  if (chordType === "aug") return base + "+"
  return base
}

export function describeDegrees(isMajor: boolean, degrees: number[]): string[] {
  return degrees.map((d) => romanNumeral(d, isMajor))
}

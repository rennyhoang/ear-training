import { ChromaticIndex, chromaticToNoteName } from "./notes"

export type ChordQuality =
  | "maj"
  | "min"
  | "dim"
  | "aug"
  | "sus2"
  | "sus4"
  | "maj7"
  | "dom7"
  | "m7"
  | "m7b5"

export interface ChordQualityDef {
  label: string
  shortLabel: string
  /** Intervals from root in semitones */
  intervals: number[]
  tier: number
}

export const CHORD_QUALITIES: Record<ChordQuality, ChordQualityDef> = {
  maj: { label: "Major", shortLabel: "maj", intervals: [0, 4, 7], tier: 1 },
  min: { label: "Minor", shortLabel: "min", intervals: [0, 3, 7], tier: 1 },
  dim: { label: "Diminished", shortLabel: "dim", intervals: [0, 3, 6], tier: 2 },
  aug: { label: "Augmented", shortLabel: "aug", intervals: [0, 4, 8], tier: 2 },
  sus2: { label: "Sus2", shortLabel: "sus2", intervals: [0, 2, 7], tier: 3 },
  sus4: { label: "Sus4", shortLabel: "sus4", intervals: [0, 5, 7], tier: 3 },
  maj7: { label: "Major 7th", shortLabel: "maj7", intervals: [0, 4, 7, 11], tier: 4 },
  dom7: { label: "Dominant 7th", shortLabel: "7", intervals: [0, 4, 7, 10], tier: 4 },
  m7: { label: "Minor 7th", shortLabel: "m7", intervals: [0, 3, 7, 10], tier: 4 },
  m7b5: { label: "Min7b5", shortLabel: "m7b5", intervals: [0, 3, 6, 10], tier: 4 },
}

export function getChordNotes(root: ChromaticIndex, quality: ChordQuality): number[] {
  return CHORD_QUALITIES[quality].intervals.map((i) => root + i)
}

export function getChordQualitiesForTier(tier: number): ChordQuality[] {
  return (Object.entries(CHORD_QUALITIES) as [ChordQuality, ChordQualityDef][])
    .filter(([_, def]) => def.tier <= tier)
    .map(([q]) => q)
}

export function describeChord(root: ChromaticIndex, quality: ChordQuality): string {
  return `${chromaticToNoteName(root)}${CHORD_QUALITIES[quality].shortLabel}`
}

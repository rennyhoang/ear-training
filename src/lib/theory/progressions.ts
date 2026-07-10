export interface ProgressionTemplate {
  name: string
  /** Scale degrees (0-indexed, 0=I, 1=ii, etc.) */
  degrees: number[]
  isMajor: boolean
  /** Whether 7th chords can be applied (pop style) */
  canUseSevenths: boolean
}

export const MAJOR_PROGRESSIONS: ProgressionTemplate[] = [
  { name: "I-V-vi-IV", degrees: [0, 4, 5, 3], isMajor: true, canUseSevenths: true },
  { name: "vi-IV-I-V", degrees: [5, 3, 0, 4], isMajor: true, canUseSevenths: true },
  { name: "I-IV-V", degrees: [0, 3, 4], isMajor: true, canUseSevenths: true },
  { name: "I-V-vi-III-IV", degrees: [0, 4, 5, 2, 3], isMajor: true, canUseSevenths: true },
  { name: "ii-V-I", degrees: [1, 4, 0], isMajor: true, canUseSevenths: true },
  { name: "I-vi-IV-V", degrees: [0, 5, 3, 4], isMajor: true, canUseSevenths: true },
  { name: "I-IV-vi-V", degrees: [0, 3, 5, 4], isMajor: true, canUseSevenths: true },
  { name: "V-vi-IV-I", degrees: [4, 5, 3, 0], isMajor: true, canUseSevenths: true },
  { name: "I-ii-IV-V", degrees: [0, 1, 3, 4], isMajor: true, canUseSevenths: true },
  { name: "I-V-vi-IV-I-IV-V", degrees: [0, 4, 5, 3, 0, 3, 4], isMajor: true, canUseSevenths: false },
]

export const MINOR_PROGRESSIONS: ProgressionTemplate[] = [
  { name: "i-VI-III-VII", degrees: [0, 5, 2, 6], isMajor: false, canUseSevenths: true },
  { name: "i-iv-VII-III", degrees: [0, 3, 6, 2], isMajor: false, canUseSevenths: true },
  { name: "i-VI-VII", degrees: [0, 5, 6], isMajor: false, canUseSevenths: true },
  { name: "i-iv-V", degrees: [0, 3, 4], isMajor: false, canUseSevenths: true },
  { name: "VI-VII-i", degrees: [5, 6, 0], isMajor: false, canUseSevenths: true },
  { name: "i-VI-III-VII-i", degrees: [0, 5, 2, 6, 0], isMajor: false, canUseSevenths: false },
]

export function getProgressionsForDifficulty(tier: number): ProgressionTemplate[] {
  const majors = tier >= 3 ? MAJOR_PROGRESSIONS : MAJOR_PROGRESSIONS.filter((p) => p.degrees.length <= 4)
  const minors = tier >= 4 ? MINOR_PROGRESSIONS : []
  return [...majors, ...minors]
}

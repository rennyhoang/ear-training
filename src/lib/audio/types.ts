export type PlayMode = "block" | "arpeggiated"

export interface PlayOptions {
  /** MIDI notes to play */
  notes: number[]
  /** Duration of each note in seconds */
  duration?: number
  /** Volume (0-1) */
  volume?: number
  /** Block chord or arpeggiated */
  mode?: PlayMode
  /** Tempo multiplier */
  tempo?: number
}

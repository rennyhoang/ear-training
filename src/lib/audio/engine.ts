import * as Tone from "tone"
import { PlayOptions } from "./types"

class AudioEngine {
  private synth: Tone.PolySynth | null = null
  private initialized = false
  private volume!: Tone.Volume

  async init() {
    if (this.initialized) return
    await Tone.start()
    this.volume = new Tone.Volume(-6).toDestination()
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "triangle",
      },
      envelope: {
        attack: 0.02,
        decay: 0.3,
        sustain: 0.4,
        release: 1.2,
      },
    }).connect(this.volume)
    this.initialized = true
  }

  async playNotes(options: PlayOptions): Promise<void> {
    if (!this.initialized) await this.init()
    if (!this.synth) return

    const { notes, duration = 1.5, mode = "block", tempo = 1 } = options

    if (mode === "arpeggiated") {
      const noteDuration = Math.max(0.12 / tempo, 0.04)
      const now = Tone.now()
      const totalDuration = noteDuration * notes.length
      notes.forEach((midi, i) => {
        this.synth!.triggerAttackRelease(
          Tone.Frequency(midi, "midi").toNote(),
          Math.max(duration / notes.length, 0.15),
          now + i * noteDuration
        )
      })
      return new Promise((resolve) => {
        setTimeout(resolve, totalDuration * 1000 + duration * 1000)
      })
    }

    const noteNames = notes.map((m) => Tone.Frequency(m, "midi").toNote())
    this.synth.triggerAttackRelease(noteNames, duration)
    return new Promise((resolve) => setTimeout(resolve, duration * 1000 + 200))
  }

  async playProgression(chords: number[][], options: { tempo?: number; chordDuration?: number } = {}): Promise<void> {
    if (!this.initialized) await this.init()
    if (!this.synth) return
    const { tempo = 1, chordDuration = 1.5 } = options
    const now = Tone.now()
    const gap = 0.15
    const totalTime = chordDuration * chords.length + gap * (chords.length - 1)

    chords.forEach((notes, i) => {
      const noteNames = notes.map((m) => Tone.Frequency(m, "midi").toNote())
      this.synth!.triggerAttackRelease(
        noteNames,
        chordDuration,
        now + i * (chordDuration + gap)
      )
    })

    return new Promise((resolve) => setTimeout(resolve, totalTime * 1000 + 300))
  }

  async playMelody(notes: number[], options: { tempo?: number } = {}): Promise<void> {
    if (!this.initialized) await this.init()
    if (!this.synth) return
    const { tempo = 1 } = options
    const noteDuration = 0.4 / tempo
    const now = Tone.now()
    const totalTime = noteDuration * notes.length

    notes.forEach((midi, i) => {
      this.synth!.triggerAttackRelease(
        Tone.Frequency(midi, "midi").toNote(),
        noteDuration * 0.9,
        now + i * noteDuration
      )
    })

    return new Promise((resolve) => setTimeout(resolve, totalTime * 1000 + 300))
  }

  dispose() {
    this.synth?.dispose()
    this.volume?.dispose()
    this.initialized = false
  }
}

export const audioEngine = new AudioEngine()

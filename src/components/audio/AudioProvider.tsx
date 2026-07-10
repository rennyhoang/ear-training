"use client"

import { createContext, useContext, useCallback, useRef, useState } from "react"
import { audioEngine } from "@/lib/audio/engine"
import type { PlayOptions } from "@/lib/audio/types"

interface AudioContextValue {
  ready: boolean
  init: () => Promise<void>
  play: (options: PlayOptions) => Promise<void>
  playProgression: (chords: number[][], options?: { tempo?: number; chordDuration?: number }) => Promise<void>
  playMelody: (notes: number[], options?: { tempo?: number }) => Promise<void>
}

const AudioCtx = createContext<AudioContextValue | null>(null)

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const initPromise = useRef<Promise<void> | null>(null)

  const init = useCallback(async () => {
    if (initPromise.current) return initPromise.current
    initPromise.current = audioEngine.init()
    await initPromise.current
    setReady(true)
  }, [])

  const play = useCallback(
    async (options: PlayOptions) => {
      if (!ready) await init()
      await audioEngine.playNotes(options)
    },
    [ready, init]
  )

  const playProgression = useCallback(
    async (chords: number[][], options?: { tempo?: number; chordDuration?: number }) => {
      if (!ready) await init()
      await audioEngine.playProgression(chords, options)
    },
    [ready, init]
  )

  const playMelody = useCallback(
    async (notes: number[], options?: { tempo?: number }) => {
      if (!ready) await init()
      await audioEngine.playMelody(notes, options)
    },
    [ready, init]
  )

  return (
    <AudioCtx.Provider value={{ ready, init, play, playProgression, playMelody }}>
      {children}
    </AudioCtx.Provider>
  )
}

export function useAudio() {
  const ctx = useContext(AudioCtx)
  if (!ctx) throw new Error("useAudio must be used within AudioProvider")
  return ctx
}

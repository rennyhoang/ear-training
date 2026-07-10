"use client"

import { useCallback, useMemo } from "react"
import { NOTE_NAMES } from "@/lib/theory/notes"
import { useAudio } from "@/components/audio/AudioProvider"

const WHITE_KEY_WIDTH = 44
const BLACK_KEY_WIDTH = 28
const WHITE_KEY_HEIGHT = 144
const BLACK_KEY_HEIGHT = 88

const WHITE_IN_OCTAVE = [0, 2, 4, 5, 7, 9, 11]
const BLACK_IN_OCTAVE = [1, 3, 6, 8, 10]

interface WhiteKey {
  midi: number
  name: string
  label: string
  globalIndex: number
}

interface BlackKey {
  midi: number
  name: string
  /** Index of the white key this black key sits behind */
  precedingWhiteGlobalIndex: number
}

function buildKeys(startOctave: number, endOctave: number) {
  const whites: WhiteKey[] = []
  const blacks: BlackKey[] = []

  let globalWhiteIndex = 0

  for (let octave = startOctave; octave <= endOctave; octave++) {
    const baseMidi = (octave + 1) * 12

    WHITE_IN_OCTAVE.forEach((chromatic) => {
      whites.push({
        midi: baseMidi + chromatic,
        name: NOTE_NAMES[chromatic],
        label: `${NOTE_NAMES[chromatic]}${octave}`,
        globalIndex: globalWhiteIndex,
      })
      globalWhiteIndex++
    })

    BLACK_IN_OCTAVE.forEach((chromatic) => {
      const precedingWhiteChromatic = chromatic - 1
      const precedingWhiteIdxInOctave = WHITE_IN_OCTAVE.indexOf(precedingWhiteChromatic)
      blacks.push({
        midi: baseMidi + chromatic,
        name: NOTE_NAMES[chromatic],
        precedingWhiteGlobalIndex: globalWhiteIndex - 7 + precedingWhiteIdxInOctave,
      })
    })
  }

  return { whites, blacks }
}

interface PianoKeyboardProps {
  startOctave?: number
  endOctave?: number
  activeNotes?: number[]
  givenNotes?: number[]
  onNoteClick?: (midi: number) => void
  showLabels?: boolean
  interactive?: boolean
  compact?: boolean
}

export function PianoKeyboard({
  startOctave = 3,
  endOctave = 5,
  activeNotes = [],
  givenNotes = [],
  onNoteClick,
  showLabels = true,
  interactive = true,
  compact = false,
}: PianoKeyboardProps) {
  const { play, init } = useAudio()

  const { whites, blacks } = useMemo(() => buildKeys(startOctave, endOctave), [startOctave, endOctave])

  const activeSet = useMemo(() => new Set(activeNotes), [activeNotes])
  const givenSet = useMemo(() => new Set(givenNotes), [givenNotes])

  const handleClick = useCallback(
    async (midi: number) => {
      if (!interactive) return
      await init()
      await play({ notes: [midi], duration: 0.5 })
      onNoteClick?.(midi)
    },
    [interactive, init, play, onNoteClick]
  )

  const scale = compact ? 0.6 : 1
  const w = WHITE_KEY_WIDTH * scale
  const wh = WHITE_KEY_HEIGHT * scale
  const bw = BLACK_KEY_WIDTH * scale
  const bh = BLACK_KEY_HEIGHT * scale
  const total = whites.length * w

  return (
    <div
      className="relative overflow-x-auto"
      style={{ width: total, minHeight: wh + 8 }}
    >
      <div className="flex">
        {whites.map((key) => {
          const isActive = activeSet.has(key.midi)
          const isGiven = givenSet.has(key.midi)
          let bg = "bg-neutral-100"
          if (isGiven) bg = "bg-emerald-300"
          else if (isActive) bg = "bg-blue-400"

          return (
            <button
              key={key.midi}
              type="button"
              onMouseDown={() => handleClick(key.midi)}
              style={{ width: w, height: wh }}
              className={`
                relative border border-neutral-600 rounded-b ${bg}
                ${interactive ? "cursor-pointer active:bg-neutral-300" : "cursor-default"}
                transition-colors
              `}
            >
              {showLabels && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-neutral-400 pointer-events-none select-none">
                  {key.name}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="absolute left-0 top-0" style={{ pointerEvents: "none" }}>
        {blacks.map((key) => {
          const x = key.precedingWhiteGlobalIndex * w + w - bw / 2
          const isActive = activeSet.has(key.midi)
          const isGiven = givenSet.has(key.midi)
          let bg = "bg-neutral-900"
          if (isGiven) bg = "bg-emerald-700"
          else if (isActive) bg = "bg-blue-700"

          return (
            <button
              key={key.midi}
              type="button"
              onMouseDown={() => handleClick(key.midi)}
              style={{
                position: "absolute",
                left: x,
                width: bw,
                height: bh,
                pointerEvents: "auto",
                zIndex: 10,
              }}
              className={`
                rounded-b border border-neutral-800 ${bg}
                ${interactive ? "cursor-pointer active:bg-neutral-700" : "cursor-default"}
                transition-colors
              `}
            />
          )
        })}
      </div>
    </div>
  )
}

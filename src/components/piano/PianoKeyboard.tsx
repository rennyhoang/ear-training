"use client"

import { useCallback, useMemo, useRef } from "react"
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
  index: number
}

interface BlackKey {
  midi: number
  name: string
  label: string
  x: number
}

function buildKeys(startOctave: number, endOctave: number) {
  const whites: WhiteKey[] = []
  const blacks: BlackKey[] = []

  let globalWhiteIndex = 0

  for (let octave = startOctave; octave <= endOctave; octave++) {
    const baseMidi = (octave + 1) * 12

    WHITE_IN_OCTAVE.forEach((chromatic, i) => {
      const midi = baseMidi + chromatic
      whites.push({
        midi,
        name: NOTE_NAMES[chromatic],
        label: `${NOTE_NAMES[chromatic]}${octave}`,
        index: globalWhiteIndex,
      })
      globalWhiteIndex++
    })

    BLACK_IN_OCTAVE.forEach((chromatic, bi) => {
      const midi = baseMidi + chromatic
      // black key sits after the white key at position (bi+1)
      const precedingWhiteIndex = globalWhiteIndex - 7 + (bi + 1)
      const x = precedingWhiteIndex * WHITE_KEY_WIDTH + WHITE_KEY_WIDTH - BLACK_KEY_WIDTH / 2
      blacks.push({
        midi,
        name: NOTE_NAMES[chromatic],
        label: `${NOTE_NAMES[chromatic]}${octave}`,
        x,
      })
    })
  }

  return { whites, blacks }
}

interface PianoKeyboardProps {
  startOctave?: number
  endOctave?: number
  activeNotes?: number[]
  onNoteClick?: (midi: number) => void
  showLabels?: boolean
  interactive?: boolean
  compact?: boolean
}

export function PianoKeyboard({
  startOctave = 3,
  endOctave = 5,
  activeNotes = [],
  onNoteClick,
  showLabels = true,
  interactive = true,
  compact = false,
}: PianoKeyboardProps) {
  const { play, init } = useAudio()

  const { whites, blacks } = useMemo(() => buildKeys(startOctave, endOctave), [startOctave, endOctave])
  const activeSet = useMemo(() => new Set(activeNotes), [activeNotes])

  const handleClick = useCallback(
    async (midi: number) => {
      if (!interactive) return
      await init()
      await play({ notes: [midi], duration: 0.5 })
      onNoteClick?.(midi)
    },
    [interactive, init, play, onNoteClick]
  )

  const w = compact ? WHITE_KEY_WIDTH * 0.6 : WHITE_KEY_WIDTH
  const bh = compact ? BLACK_KEY_HEIGHT * 0.6 : BLACK_KEY_HEIGHT
  const wh = compact ? WHITE_KEY_HEIGHT * 0.6 : WHITE_KEY_HEIGHT
  const bw = compact ? BLACK_KEY_WIDTH * 0.6 : BLACK_KEY_WIDTH

  const total = whites.length * w

  return (
    <div
      className="relative overflow-x-auto"
      style={{ width: total, minHeight: wh + 8 }}
    >
      {/* White keys */}
      <div className="flex">
        {whites.map((key) => (
          <button
            key={key.midi}
            type="button"
            onMouseDown={() => handleClick(key.midi)}
            style={{ width: w, height: wh }}
            className={`
              relative border border-neutral-600 rounded-b
              ${activeSet.has(key.midi) ? "bg-blue-400" : "bg-neutral-100"}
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
        ))}
      </div>
      {/* Black keys */}
      <div className="absolute left-0 top-0" style={{ pointerEvents: "none" }}>
        {blacks.map((key) => (
          <button
            key={key.midi}
            type="button"
            onMouseDown={() => handleClick(key.midi)}
            style={{
              position: "absolute",
              left: key.x,
              width: bw,
              height: bh,
              pointerEvents: "auto",
              zIndex: 10,
            }}
            className={`
              rounded-b border border-neutral-800
              ${activeSet.has(key.midi) ? "bg-blue-700" : "bg-neutral-900"}
              ${interactive ? "cursor-pointer active:bg-neutral-700" : "cursor-default"}
              transition-colors
            `}
          />
        ))}
      </div>
    </div>
  )
}

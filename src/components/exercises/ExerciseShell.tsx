"use client"

import { useState, useCallback } from "react"
import { PlayButton } from "@/components/audio/PlayButton"

interface ExerciseShellProps {
  title: string
  onPlay: () => Promise<void>
  children: React.ReactNode
  feedback?: {
    correct: boolean
    correctAnswer?: string
  } | null
  onNext?: () => void
  score: { correct: number; total: number }
  questionNumber?: number
}

export function ExerciseShell({
  title,
  onPlay,
  children,
  feedback,
  onNext,
  score,
  questionNumber,
}: ExerciseShellProps) {
  const [playing, setPlaying] = useState(false)

  const handlePlay = useCallback(async () => {
    setPlaying(true)
    try {
      await onPlay()
    } finally {
      setPlaying(false)
    }
  }, [onPlay])

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {questionNumber !== undefined && (
            <p className="text-sm text-neutral-500">
              Question {questionNumber}
            </p>
          )}
        </div>
        <div className="text-right text-sm">
          <span className="text-neutral-400">Score: </span>
          <span className="font-mono">
            {score.correct}/{score.total}
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <PlayButton onClick={handlePlay} disabled={playing} label={playing ? "Playing..." : "Play"} />
      </div>

      <div className="min-h-[200px]">{children}</div>

      {feedback && (
        <div
          className={`rounded-lg border p-4 text-center ${
            feedback.correct
              ? "border-green-700 bg-green-900/30 text-green-300"
              : "border-red-700 bg-red-900/30 text-red-300"
          }`}
        >
          <p className="font-semibold">
            {feedback.correct ? "Correct!" : "Not quite"}
          </p>
          {feedback.correctAnswer && (
            <p className="mt-1 text-sm text-neutral-400">
              Answer: {feedback.correctAnswer}
            </p>
          )}
        </div>
      )}

      {feedback && onNext && (
        <div className="flex justify-center">
          <button
            onClick={onNext}
            className="rounded bg-neutral-100 px-6 py-2 font-medium text-neutral-900 hover:bg-neutral-200"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

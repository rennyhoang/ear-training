"use client"

import { useState, useCallback, useEffect } from "react"
import { useAudio } from "@/components/audio/AudioProvider"
import { ExerciseShell } from "./ExerciseShell"
import { SessionSummary } from "./SessionSummary"
import { generateChordQuestion, ChordQuestion } from "@/lib/exercises/generators"
import { CHORD_QUALITIES, ChordQuality, getChordQualitiesForTier, describeChord } from "@/lib/theory/chords"
import { useExerciseSession } from "@/lib/exercises/useSession"
import { useSettings } from "@/lib/useSettings"

interface ChordExerciseProps {
  difficulty?: number
}

export function ChordExercise({ difficulty: propDifficulty }: ChordExerciseProps) {
  const { play } = useAudio()
  const { settings } = useSettings()
  const difficulty = propDifficulty ?? settings.chordDifficulty
  const questionsPerSession = settings.questionsPerSession
  const session = useExerciseSession("CHORD", difficulty)
  const [question, setQuestion] = useState<ChordQuestion | null>(null)
  const [questionNum, setQuestionNum] = useState(0)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [feedback, setFeedback] = useState<{ correct: boolean; correctAnswer?: string } | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<ChordQuality | null>(null)
  const [hasPlayed, setHasPlayed] = useState(false)
  const [mode, setMode] = useState<"quality" | "full">("quality")
  const [showSummary, setShowSummary] = useState(false)

  const qualities = getChordQualitiesForTier(difficulty)

  const newQuestion = useCallback(() => {
    if (session.questionCount >= questionsPerSession) {
      setShowSummary(true)
      session.saveSession()
      return
    }
    setQuestion(generateChordQuestion(difficulty))
    setFeedback(null)
    setSelectedQuality(null)
    setHasPlayed(false)
    setQuestionNum((n) => n + 1)
  }, [difficulty, session, questionsPerSession])

  useEffect(() => {
    newQuestion()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePlay = useCallback(async () => {
    if (!question) return
    setHasPlayed(true)
    await play({ notes: question.midiNotes, duration: 1.5, mode: "block" })
  }, [question, play])

  const handleAnswer = useCallback(
    (quality: ChordQuality) => {
      if (!question || feedback) return
      setSelectedQuality(quality)
      const correct = quality === question.quality
      const correctAnswer = describeChord(question.root, question.quality)
      setFeedback({ correct, correctAnswer })
      setScore((s) => ({
        correct: s.correct + (correct ? 1 : 0),
        total: s.total + 1,
      }))
      session.recordAnswer(correct, quality, correctAnswer)
    },
    [question, feedback, session]
  )

  const handleReplayChord = useCallback(async () => {
    if (!question) return
    await play({ notes: question.midiNotes, duration: 1.5, mode: "block" })
  }, [question, play])

  if (showSummary && session.lastResult) {
    return (
      <SessionSummary
        result={session.lastResult}
        onContinue={() => {
          session.resetSession()
          setScore({ correct: 0, total: 0 })
          setShowSummary(false)
        }}
      />
    )
  }

  if (!question) return null

  return (
    <ExerciseShell
      title="Chord Identification"
      onPlay={handlePlay}
      feedback={feedback}
      onNext={newQuestion}
      score={{ correct: score.correct, total: Math.min(score.total, questionsPerSession) }}
      questionNumber={questionNum}
    >
      <div className="space-y-6">
        {hasPlayed && (
          <div className="flex flex-wrap justify-center gap-2">
            {qualities.map((q) => (
              <button
                key={q}
                onClick={() => handleAnswer(q)}
                disabled={!!feedback}
                className={`
                  rounded-lg border px-4 py-2 text-sm font-medium transition-colors
                  ${
                    selectedQuality === q && feedback
                      ? q === question.quality
                        ? "border-green-600 bg-green-900/30 text-green-300"
                        : "border-red-600 bg-red-900/30 text-red-300"
                      : feedback && q === question.quality
                        ? "border-green-600 bg-green-900/30 text-green-300"
                        : "border-neutral-700 bg-neutral-800 hover:bg-neutral-700"
                  }
                  ${feedback ? "opacity-70" : "hover:border-neutral-600"}
                  disabled:cursor-default
                `}
              >
                {CHORD_QUALITIES[q].label}
              </button>
            ))}
          </div>
        )}

        {!hasPlayed && (
          <p className="text-center text-neutral-500">Press Play to hear the chord.</p>
        )}

        {hasPlayed && !feedback && (
          <div className="flex justify-center">
            <button
              onClick={handleReplayChord}
              className="text-sm text-neutral-500 underline hover:text-neutral-300"
            >
              Replay
            </button>
          </div>
        )}

        {feedback && (
          <div className="flex justify-center">
            <button
              onClick={handleReplayChord}
              className="text-sm text-neutral-500 underline hover:text-neutral-300"
            >
              Hear answer
            </button>
          </div>
        )}
      </div>
    </ExerciseShell>
  )
}

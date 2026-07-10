"use client"

import { useState, useCallback, useEffect } from "react"
import { useAudio } from "@/components/audio/AudioProvider"
import { ExerciseShell } from "./ExerciseShell"
import { SessionSummary } from "./SessionSummary"
import { PianoKeyboard } from "@/components/piano/PianoKeyboard"
import { generateMelodyQuestion, MelodyQuestion } from "@/lib/exercises/generators"
import { useExerciseSession } from "@/lib/exercises/useSession"
import { useSettings } from "@/lib/useSettings"

interface MelodyExerciseProps {
  difficulty?: number
}

const NOTE_NAMES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

export function MelodyExercise({ difficulty: propDifficulty }: MelodyExerciseProps) {
  const { play, playMelody } = useAudio()
  const { settings } = useSettings()
  const difficulty = propDifficulty ?? settings.melodyDifficulty
  const questionsPerSession = settings.questionsPerSession
  const session = useExerciseSession("MELODY", difficulty)
  const [question, setQuestion] = useState<MelodyQuestion | null>(null)
  const [questionNum, setQuestionNum] = useState(0)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [feedback, setFeedback] = useState<{ correct: boolean; correctAnswer?: string } | null>(null)
  const [userNotes, setUserNotes] = useState<number[]>([])
  const [hasPlayed, setHasPlayed] = useState(false)
  const [showSummary, setShowSummary] = useState(false)

  const newQuestion = useCallback(() => {
    if (session.questionCount >= questionsPerSession) {
      setShowSummary(true)
      session.saveSession()
      return
    }
    setQuestion(generateMelodyQuestion(difficulty))
    setUserNotes([])
    setFeedback(null)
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
    // Play key reference first (I chord), then melody
    await play({
      notes: [
        question.tonic + 4 * 12,
        question.tonic + 4 * 12 + 4,
        question.tonic + 4 * 12 + 7,
      ],
      duration: 1,
      mode: "block",
    })
    setTimeout(async () => {
      await playMelody(question.midiNotes, { tempo: 1 })
    }, 1500)
  }, [question, play, playMelody])

  const handleReplay = useCallback(async () => {
    if (!question) return
    await playMelody(question.midiNotes, { tempo: 1 })
  }, [question, playMelody])

  const handleNoteClick = useCallback(
    (midi: number) => {
      if (feedback) return
      setUserNotes((prev) => [...prev, midi])
    },
    [feedback]
  )

  const handleRemoveLast = useCallback(() => {
    setUserNotes((prev) => prev.slice(0, -1))
  }, [])

  const handleClear = useCallback(() => {
    setUserNotes([])
  }, [])

  const handleSubmit = useCallback(() => {
    if (!question || feedback) return
    if (userNotes.length === 0) return

    const correct =
      userNotes.length === question.midiNotes.length &&
      userNotes.every((n, i) => n === question.midiNotes[i])

    const correctNames = question.midiNotes
      .map((m) => `${NOTE_NAMES_SHARP[m % 12]}${Math.floor(m / 12) - 1}`)
      .join(" ")

    setFeedback({ correct, correctAnswer: correctNames })
    setScore((s) => ({
      correct: s.correct + (correct ? 1 : 0),
      total: s.total + 1,
    }))
    session.recordAnswer(correct, userNotes, correctNames)
  }, [question, feedback, userNotes, session])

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

  const userNoteNames = userNotes
    .map((m) => `${NOTE_NAMES_SHARP[m % 12]}${Math.floor(m / 12) - 1}`)
    .join(" ")

  return (
    <ExerciseShell
      title="Melody Transcription"
      onPlay={handlePlay}
      feedback={feedback}
      onNext={newQuestion}
      score={{ correct: score.correct, total: Math.min(score.total, questionsPerSession) }}
      questionNumber={questionNum}
    >
      <div className="space-y-6">
        {hasPlayed && !feedback && (
          <button
            onClick={handleReplay}
            className="mx-auto block text-sm text-neutral-500 underline hover:text-neutral-300"
          >
            Replay melody
          </button>
        )}

        <div className="min-h-[40px] rounded border border-neutral-700 bg-neutral-900 p-3 text-center font-mono text-lg">
          {userNotes.length > 0
            ? userNoteNames
            : hasPlayed
              ? "Click the piano keys to enter the melody"
              : "Press Play to hear the melody"}
        </div>

        <div className="flex justify-center">
          <PianoKeyboard
            startOctave={3}
            endOctave={5}
            activeNotes={userNotes}
            onNoteClick={handleNoteClick}
            interactive={!feedback}
            compact
          />
        </div>

        {hasPlayed && !feedback && (
          <div className="flex justify-center gap-3">
            {userNotes.length > 0 && (
              <>
                <button
                  onClick={handleRemoveLast}
                  className="rounded border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-800"
                >
                  Remove last
                </button>
                <button
                  onClick={handleClear}
                  className="rounded border border-neutral-700 px-3 py-1 text-sm hover:bg-neutral-800"
                >
                  Clear all
                </button>
              </>
            )}
            {userNotes.length > 0 && (
              <button
                onClick={handleSubmit}
                className="rounded bg-neutral-100 px-4 py-1 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
              >
                Submit ({userNotes.length}/{question.midiNotes.length} notes)
              </button>
            )}
          </div>
        )}

        {!hasPlayed && (
          <p className="text-center text-neutral-500">
            Press Play to hear the melody (a reference chord will play first).
          </p>
        )}

        {feedback && (
          <button
            onClick={handleReplay}
            className="mx-auto block text-sm text-neutral-500 underline hover:text-neutral-300"
          >
            Hear answer
          </button>
        )}
      </div>
    </ExerciseShell>
  )
}

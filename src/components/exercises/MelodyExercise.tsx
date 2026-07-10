"use client"

import { useState, useCallback, useEffect } from "react"
import { useAudio } from "@/components/audio/AudioProvider"
import { ExerciseShell } from "./ExerciseShell"
import { SessionSummary } from "./SessionSummary"
import { PianoKeyboard } from "@/components/piano/PianoKeyboard"
import { generateMelodyQuestion, MelodyQuestion } from "@/lib/exercises/generators"
import { useExerciseSession } from "@/lib/exercises/useSession"
import { useSettings } from "@/lib/useSettings"

const NOTE_NAMES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

function noteLabel(midi: number): string {
  return `${NOTE_NAMES_SHARP[midi % 12]}${Math.floor(midi / 12) - 1}`
}

interface MelodyExerciseProps {
  difficulty?: number
}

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
    const q = generateMelodyQuestion(difficulty)
    setQuestion(q)
    // First note is given to the user
    setUserNotes([q.midiNotes[0]])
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
      if (!question || feedback) return

      const nextIndex = userNotes.length
      if (nextIndex >= question.midiNotes.length) return

      const correctNote = question.midiNotes[nextIndex]
      const isCorrect = midi === correctNote
      const correctNames = question.midiNotes
        .map((m) => noteLabel(m))
        .join(" ")

      if (isCorrect) {
        const newNotes = [...userNotes, midi]
        setUserNotes(newNotes)

        // All notes matched
        if (newNotes.length === question.midiNotes.length) {
          setFeedback({ correct: true, correctAnswer: correctNames })
          setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }))
          session.recordAnswer(true, newNotes, correctNames)
        }
      } else {
        // Wrong note → immediate feedback
        setFeedback({ correct: false, correctAnswer: correctNames })
        setScore((s) => ({ correct: s.correct, total: s.total + 1 }))
        session.recordAnswer(false, userNotes, correctNames)
      }
    },
    [question, feedback, userNotes, session]
  )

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

  const givenNote = question.midiNotes[0]
  const enteredNotes = userNotes.slice(0) // all notes including given
  const givenNames = givenNote ? noteLabel(givenNote) : ""
  const userEnteredLabels = userNotes.slice(1).map((m) => noteLabel(m)).join(" ")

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
          {hasPlayed ? (
            <>
              <span className="text-emerald-400">{givenNames}</span>
              {userEnteredLabels && (
                <span className="text-neutral-100">
                  {" "}{userEnteredLabels}
                </span>
              )}
              {userNotes.length < question.midiNotes.length && !feedback && (
                <span className="text-neutral-600 animate-pulse"> _</span>
              )}
            </>
          ) : (
            "Press Play to hear the melody"
          )}
        </div>

        <div className="flex justify-center">
          <PianoKeyboard
            startOctave={3}
            endOctave={5}
            activeNotes={userNotes.slice(0)}
            givenNotes={[givenNote]}
            onNoteClick={handleNoteClick}
            interactive={!feedback}
            compact
          />
        </div>

        {hasPlayed && !feedback && userNotes.length < question.midiNotes.length && (
          <p className="text-center text-sm text-neutral-500">
            Note {userNotes.length} of {question.midiNotes.length} — click the next pitch
          </p>
        )}

        {hasPlayed && !feedback && userNotes.length >= question.midiNotes.length && (
          <p className="text-center text-sm text-green-400">All notes entered!</p>
        )}

        {!hasPlayed && (
          <p className="text-center text-neutral-500">
            Press Play to hear the melody (the first note is given).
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

"use client"

import { useState, useCallback, useEffect } from "react"
import { useAudio } from "@/components/audio/AudioProvider"
import { ExerciseShell } from "./ExerciseShell"
import { SessionSummary } from "./SessionSummary"
import { generateProgressionQuestion, ProgressionQuestion } from "@/lib/exercises/generators"
import { chromaticToNoteName } from "@/lib/theory/notes"
import { describeDegrees } from "@/lib/theory/scales"
import { useExerciseSession } from "@/lib/exercises/useSession"
import { useSettings } from "@/lib/useSettings"

interface ProgressionExerciseProps {
  difficulty?: number
}

const SLOT_OPTIONS = ["I", "ii", "iii", "IV", "V", "vi", "vii°"]
const MINOR_OPTIONS = ["i", "ii°", "III", "iv", "v", "VI", "VII"]

export function ProgressionExercise({ difficulty: propDifficulty }: ProgressionExerciseProps) {
  const { play, playProgression } = useAudio()
  const { settings } = useSettings()
  const difficulty = propDifficulty ?? settings.progressionDifficulty
  const questionsPerSession = settings.questionsPerSession
  const session = useExerciseSession("PROGRESSION", difficulty)
  const [question, setQuestion] = useState<ProgressionQuestion | null>(null)
  const [questionNum, setQuestionNum] = useState(0)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [feedback, setFeedback] = useState<{ correct: boolean; correctAnswer?: string } | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [hasPlayed, setHasPlayed] = useState(false)
  const [currentSlot, setCurrentSlot] = useState(0)
  const [showSummary, setShowSummary] = useState(false)

  const newQuestion = useCallback(() => {
    if (session.questionCount >= questionsPerSession) {
      setShowSummary(true)
      session.saveSession()
      return
    }
    const q = generateProgressionQuestion(difficulty)
    setQuestion(q)
    setAnswers(new Array(q.degrees.length).fill(null))
    setFeedback(null)
    setHasPlayed(false)
    setCurrentSlot(0)
    setQuestionNum((n) => n + 1)
  }, [difficulty, session, questionsPerSession])

  useEffect(() => {
    newQuestion()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePlay = useCallback(async () => {
    if (!question) return
    setHasPlayed(true)
    await playProgression(question.midiChords, { tempo: 1, chordDuration: 1.5 })
  }, [question, playProgression])

  const handleReplayChord = useCallback(
    async (index: number) => {
      if (!question) return
      await playProgression([question.midiChords[index]], { chordDuration: 1.5 })
    },
    [question, playProgression]
  )

  const handleReplayAll = useCallback(async () => {
    if (!question) return
    await playProgression(question.midiChords, { tempo: 1, chordDuration: 1.5 })
  }, [question, playProgression])

  const handlePlayTonic = useCallback(async () => {
    if (!question) return
    const root = question.tonic + 4 * 12
    await play({
      notes: [root, root + 4, root + 7],
      duration: 1.5,
      mode: "block",
    })
  }, [question, play])

  const handleSelectSlot = useCallback((index: number) => {
    setCurrentSlot(index)
  }, [])

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (feedback) return
      const newAnswers = [...answers]
      newAnswers[currentSlot] = optionIndex
      setAnswers(newAnswers)

      const nextEmpty = newAnswers.findIndex((a, i) => a === null && i < newAnswers.length)
      if (nextEmpty >= 0) {
        setCurrentSlot(nextEmpty)
      }
    },
    [answers, currentSlot, feedback]
  )

  const handleSubmit = useCallback(() => {
    if (!question || feedback) return
    if (answers.some((a) => a === null)) return

    const correctAnswers = question.degrees
    const allCorrect = answers.every((a, i) => a === correctAnswers[i])
    const correctAnswerStr = describeDegrees(question.isMajor, question.degrees).join(" - ")

    setFeedback({
      correct: allCorrect,
      correctAnswer: correctAnswerStr,
    })
    setScore((s) => ({
      correct: s.correct + (allCorrect ? 1 : 0),
      total: s.total + 1,
    }))
    session.recordAnswer(allCorrect, answers, correctAnswerStr)
  }, [question, feedback, answers, session])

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

  const options = question.isMajor ? SLOT_OPTIONS : MINOR_OPTIONS
  const keyName = chromaticToNoteName(question.tonic) + (question.isMajor ? " Major" : " Minor")
  const allAnswered = answers.every((a) => a !== null)

  return (
    <ExerciseShell
      title="Chord Progression Identification"
      onPlay={handlePlay}
      feedback={feedback}
      onNext={newQuestion}
      score={{ correct: score.correct, total: Math.min(score.total, questionsPerSession) }}
      questionNumber={questionNum}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-center gap-3">
          <span className="rounded bg-neutral-800 px-3 py-1 text-sm text-neutral-300">
            Key: {keyName}
          </span>
          <button
            onClick={handlePlayTonic}
            className="rounded border border-neutral-700 px-2.5 py-1 text-xs text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
          >
            Play tonic
          </button>
        </div>

        {hasPlayed && !feedback && (
          <button
            onClick={handleReplayAll}
            className="mx-auto block text-sm text-neutral-500 underline hover:text-neutral-300"
          >
            Replay progression
          </button>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {question.degrees.map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <button
                onClick={() => handleReplayChord(i)}
                className="text-xs text-neutral-500 underline hover:text-neutral-300"
              >
                {i + 1}
              </button>
              <button
                onClick={() => handleSelectSlot(i)}
                className={`
                  flex h-12 w-14 items-center justify-center rounded border text-sm font-mono
                  ${currentSlot === i && !feedback
                    ? "border-neutral-400 bg-neutral-800"
                    : "border-neutral-700 bg-neutral-900"}
                  ${feedback
                    ? answers[i] === question.degrees[i]
                      ? "border-green-600 text-green-400"
                      : "border-red-600 text-red-400"
                    : "text-neutral-300"}
                  hover:border-neutral-500
                `}
              >
                {answers[i] !== null ? options[answers[i]] : "?"}
              </button>
            </div>
          ))}
        </div>

        {hasPlayed && !feedback && (
          <>
            <div className="flex flex-wrap justify-center gap-2">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectOption(i)}
                  className={`
                    rounded border px-3 py-1.5 text-sm font-mono
                    ${answers[currentSlot] === i
                      ? "border-neutral-400 bg-neutral-700"
                      : "border-neutral-700 bg-neutral-800 hover:bg-neutral-700"}
                  `}
                >
                  {opt}
                </button>
              ))}
            </div>

            {allAnswered && (
              <div className="flex justify-center">
                <button
                  onClick={handleSubmit}
                  className="rounded bg-neutral-100 px-6 py-2 font-medium text-neutral-900 hover:bg-neutral-200"
                >
                  Submit
                </button>
              </div>
            )}
          </>
        )}

        {!hasPlayed && (
          <p className="text-center text-neutral-500">Press Play to hear the progression.</p>
        )}

        {feedback && (
          <button
            onClick={handleReplayAll}
            className="mx-auto block text-sm text-neutral-500 underline hover:text-neutral-300"
          >
            Replay answer
          </button>
        )}
      </div>
    </ExerciseShell>
  )
}

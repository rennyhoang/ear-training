"use client"

import { useCallback, useRef, useState } from "react"

export interface AnswerRecord {
  questionIndex: number
  correct: boolean
  userAnswer: unknown
  correctAnswer: unknown
  responseMs: number | null
}

export interface SessionResult {
  total: number
  correct: number
  answers: AnswerRecord[]
}

export function useExerciseSession(type: "CHORD" | "PROGRESSION" | "MELODY", difficulty: number) {
  const answersRef = useRef<AnswerRecord[]>([])
  const questionIndexRef = useRef(0)
  const [saving, setSaving] = useState(false)
  const [lastResult, setLastResult] = useState<SessionResult | null>(null)

  const recordAnswer = useCallback(
    (correct: boolean, userAnswer: unknown, correctAnswer: unknown) => {
      answersRef.current.push({
        questionIndex: questionIndexRef.current,
        correct,
        userAnswer,
        correctAnswer,
        responseMs: null,
      })
      questionIndexRef.current++
    },
    []
  )

  const saveSession = useCallback(async () => {
    const answers = answersRef.current
    if (answers.length === 0) return

    setSaving(true)
    try {
      const res = await fetch("/api/exercises/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          difficulty,
          answers,
        }),
      })
      if (!res.ok) throw new Error("Failed to save session")
      const data = await res.json()

      setLastResult({
        total: answers.length,
        correct: answers.filter((a) => a.correct).length,
        answers: [...answers],
      })
      answersRef.current = []
      questionIndexRef.current = 0
      return data.id
    } finally {
      setSaving(false)
    }
  }, [type, difficulty])

  const resetSession = useCallback(() => {
    answersRef.current = []
    questionIndexRef.current = 0
    setLastResult(null)
  }, [])

  return {
    recordAnswer,
    saveSession,
    resetSession,
    saving,
    lastResult,
    questionCount: questionIndexRef.current,
  }
}

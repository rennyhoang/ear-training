import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { z } from "zod"

const answerSchema = z.object({
  questionIndex: z.number(),
  correct: z.boolean(),
  userAnswer: z.any(),
  correctAnswer: z.any(),
  responseMs: z.number().nullable().optional(),
})

const schema = z.object({
  type: z.enum(["CHORD", "PROGRESSION", "MELODY"]),
  difficulty: z.number().min(1).max(5),
  answers: z.array(answerSchema),
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error }, { status: 400 })
  }

  const { type, difficulty, answers } = parsed.data

  const exerciseSession = await prisma.exerciseSession.create({
    data: {
      userId: session.user.id,
      type,
      difficulty,
      totalQuestions: answers.length,
      correctCount: answers.filter((a) => a.correct).length,
      endedAt: new Date(),
      answers: {
        create: answers.map((a) => ({
          questionIndex: a.questionIndex,
          correct: a.correct,
          userAnswer: a.userAnswer,
          correctAnswer: a.correctAnswer,
          responseMs: a.responseMs ?? null,
        })),
      },
    },
  })

  return NextResponse.json({ id: exerciseSession.id })
}

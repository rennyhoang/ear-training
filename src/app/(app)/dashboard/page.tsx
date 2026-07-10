import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db"
import Link from "next/link"

const exercises = [
  { href: "/exercises/chords", label: "Chord Identification", desc: "Identify chord qualities by ear", type: "CHORD" as const },
  { href: "/exercises/progressions", label: "Chord Progressions", desc: "Recognize common pop progressions", type: "PROGRESSION" as const },
  { href: "/exercises/melodies", label: "Melody Transcription", desc: "Transcribe melodies by ear", type: "MELODY" as const },
]

export default async function DashboardPage() {
  const session = await auth()
  const userId = session?.user?.id

  const stats = userId
    ? await Promise.all(
        exercises.map(async (ex) => {
          const sessions = await prisma.exerciseSession.findMany({
            where: { userId, type: ex.type },
            select: { correctCount: true, totalQuestions: true },
          })
          const totalCorrect = sessions.reduce((s, x) => s + x.correctCount, 0)
          const totalQuestions = sessions.reduce((s, x) => s + x.totalQuestions, 0)
          return {
            ...ex,
            totalSessions: sessions.length,
            accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : null,
          }
        })
      )
    : []

  const recentSessions = userId
    ? await prisma.exerciseSession.findMany({
        where: { userId },
        orderBy: { startedAt: "desc" },
        take: 10,
      })
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome{session?.user?.name ? `, ${session.user.name}` : ""}
        </h1>
        <p className="mt-1 text-neutral-400">Pick an exercise to start training.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((ex) => (
          <Link
            key={ex.href}
            href={ex.href}
            className="rounded-lg border border-neutral-800 bg-neutral-900 p-5 transition hover:border-neutral-700 hover:bg-neutral-800"
          >
            <h2 className="font-semibold">{ex.label}</h2>
            <p className="mt-1 text-sm text-neutral-400">{ex.desc}</p>
            <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500">
              {ex.accuracy !== null ? (
                <>
                  <span className={ex.accuracy >= 80 ? "text-green-400" : ex.accuracy >= 50 ? "text-yellow-400" : "text-red-400"}>
                    {ex.accuracy}%
                  </span>
                  <span>{ex.totalSessions} sessions</span>
                </>
              ) : (
                <span>No sessions yet</span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {recentSessions.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Recent Sessions</h2>
          <div className="space-y-2">
            {recentSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm"
              >
                <span className="rounded bg-neutral-800 px-2 py-0.5 text-xs font-medium uppercase">
                  {s.type}
                </span>
                <span>
                  {s.correctCount}/{s.totalQuestions} correct
                </span>
                <span className="text-neutral-600">
                  ({s.totalQuestions > 0 ? Math.round((s.correctCount / s.totalQuestions) * 100) : 0}%)
                </span>
                <span className="ml-auto text-neutral-500">
                  {s.startedAt.toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

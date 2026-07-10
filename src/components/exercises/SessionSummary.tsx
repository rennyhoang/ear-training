"use client"

import type { SessionResult } from "@/lib/exercises/useSession"

interface SessionSummaryProps {
  result: SessionResult
  onContinue: () => void
}

export function SessionSummary({ result, onContinue }: SessionSummaryProps) {
  const pct = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  return (
    <div className="mx-auto max-w-md space-y-6 text-center">
      <h2 className="text-xl font-bold">Session Complete</h2>

      <div className="rounded-lg border border-neutral-700 bg-neutral-900 p-6">
        <div className="text-5xl font-bold">
          {pct}%
        </div>
        <p className="mt-2 text-neutral-400">
          {result.correct}/{result.total} correct
        </p>
      </div>

      <div className="flex justify-center gap-4">
        <a
          href="/dashboard"
          className="rounded border border-neutral-700 px-6 py-2 text-sm hover:bg-neutral-800"
        >
          Back to Dashboard
        </a>
        <button
          onClick={onContinue}
          className="rounded bg-neutral-100 px-6 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
        >
          New Session
        </button>
      </div>
    </div>
  )
}

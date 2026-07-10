import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Ear Trainer
      </h1>
      <p className="mt-4 max-w-md text-neutral-400">
        Train your ear for pop piano. Identify chords, recognise progressions,
        and transcribe melodies.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/signup"
          className="rounded bg-neutral-100 px-6 py-3 font-medium text-neutral-900 hover:bg-neutral-200"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="rounded border border-neutral-700 px-6 py-3 font-medium hover:bg-neutral-900"
        >
          Sign in
        </Link>
      </div>
    </div>
  )
}

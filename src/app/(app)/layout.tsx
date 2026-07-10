import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { AudioProvider } from "@/components/audio/AudioProvider"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-neutral-800">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="text-lg font-bold">
            Ear Trainer
          </Link>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/dashboard" className="hover:text-neutral-300">
              Dashboard
            </Link>
            <Link href="/exercises/chords" className="hover:text-neutral-300">
              Chords
            </Link>
            <Link
              href="/exercises/progressions"
              className="hover:text-neutral-300"
            >
              Progressions
            </Link>
            <Link href="/exercises/melodies" className="hover:text-neutral-300">
              Melodies
            </Link>
            <Link href="/settings" className="hover:text-neutral-300">
              Settings
            </Link>
          </div>
          <form
            action={async () => {
              "use server"
              const { signOut } = await import("@/lib/auth")
              await signOut()
            }}
          >
            <button
              type="submit"
              className="rounded bg-neutral-800 px-3 py-1.5 text-sm hover:bg-neutral-700"
            >
              Sign out
            </button>
          </form>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <AudioProvider>{children}</AudioProvider>
      </main>
    </div>
  )
}

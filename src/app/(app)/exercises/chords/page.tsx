import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ChordExercise } from "@/components/exercises/ChordExercise"

export default async function ChordsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return <ChordExercise difficulty={2} />
}

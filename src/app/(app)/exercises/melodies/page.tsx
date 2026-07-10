import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { MelodyExercise } from "@/components/exercises/MelodyExercise"

export default async function MelodiesPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return <MelodyExercise difficulty={2} />
}

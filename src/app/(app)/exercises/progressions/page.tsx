import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ProgressionExercise } from "@/components/exercises/ProgressionExercise"

export default async function ProgressionsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return <ProgressionExercise difficulty={2} />
}

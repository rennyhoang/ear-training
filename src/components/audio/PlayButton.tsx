"use client"

import { useAudio } from "./AudioProvider"

interface PlayButtonProps {
  onClick: () => Promise<void> | void
  label?: string
  disabled?: boolean
}

export function PlayButton({ onClick, label = "Play", disabled }: PlayButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-full bg-neutral-100 px-6 py-2 font-medium text-neutral-900 hover:bg-neutral-200 disabled:opacity-40"
    >
      {label}
    </button>
  )
}

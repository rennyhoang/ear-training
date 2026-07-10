"use client"

import { useState, useEffect, useCallback } from "react"

export interface UserSettings {
  chordDifficulty: number
  progressionDifficulty: number
  melodyDifficulty: number
  preferFlats: boolean
  questionsPerSession: number
  playMode: "block" | "arpeggiated"
}

const DEFAULT: UserSettings = {
  chordDifficulty: 2,
  progressionDifficulty: 2,
  melodyDifficulty: 2,
  preferFlats: false,
  questionsPerSession: 10,
  playMode: "block",
}

const STORAGE_KEY = "ear-trainer-settings"

function loadSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT, ...JSON.parse(raw) }
  } catch {}
  return DEFAULT
}

function saveSettings(settings: UserSettings) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setSettings(loadSettings())
    setLoaded(true)
  }, [])

  const update = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  return { settings, update, loaded }
}

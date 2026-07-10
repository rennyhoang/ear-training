"use client"

import { useSettings } from "@/lib/useSettings"

export default function SettingsPage() {
  const { settings, update, loaded } = useSettings()

  if (!loaded) return null

  return (
    <div className="mx-auto max-w-md space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-neutral-400 uppercase tracking-wide">
          Exercise Difficulty
        </h2>

        {([
          { key: "chordDifficulty", label: "Chord Identification" },
          { key: "progressionDifficulty", label: "Chord Progressions" },
          { key: "melodyDifficulty", label: "Melody Transcription" },
        ] as const).map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between">
            <span className="text-sm">{label}</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((d) => (
                <button
                  key={d}
                  onClick={() => update({ [key]: d })}
                  className={`h-8 w-8 rounded text-xs font-mono ${
                    settings[key] === d
                      ? "bg-neutral-100 text-neutral-900"
                      : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-neutral-400 uppercase tracking-wide">
          Preferences
        </h2>

        <div className="flex items-center justify-between">
          <span className="text-sm">Notation style</span>
          <select
            value={settings.preferFlats ? "flats" : "sharps"}
            onChange={(e) => update({ preferFlats: e.target.value === "flats" })}
            className="rounded border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-sm"
          >
            <option value="sharps">Sharps (#)</option>
            <option value="flats">Flats (b)</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm">Chord playback</span>
          <select
            value={settings.playMode}
            onChange={(e) => update({ playMode: e.target.value as "block" | "arpeggiated" })}
            className="rounded border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-sm"
          >
            <option value="block">Block chord</option>
            <option value="arpeggiated">Arpeggiated</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm">Questions per session</span>
          <input
            type="number"
            min={5}
            max={30}
            value={settings.questionsPerSession}
            onChange={(e) => update({ questionsPerSession: Math.max(5, Math.min(30, parseInt(e.target.value) || 10)) })}
            className="w-20 rounded border border-neutral-700 bg-neutral-800 px-3 py-1.5 text-sm text-center"
          />
        </div>
      </section>

      <section className="rounded border border-neutral-800 bg-neutral-900 p-4 text-sm text-neutral-400">
        Settings are stored locally in your browser.
      </section>
    </div>
  )
}

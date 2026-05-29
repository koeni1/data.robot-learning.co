'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Dataset {
  repo: string
  featured: boolean
  episodes: number | null
  frames: number | null
  fps: number | null
}

interface UserStats {
  username: string
  episodes: number
  hours: number | null
  featured: number
}

function aggregateByUser(datasets: Dataset[]): UserStats[] {
  const map = new Map<string, UserStats>()

  for (const ds of datasets) {
    const username = ds.repo.split('/')[0]
    if (!map.has(username)) {
      map.set(username, { username, episodes: 0, hours: null, featured: 0 })
    }
    const u = map.get(username)!
    u.episodes += ds.episodes ?? 0
    u.featured += ds.featured ? 1 : 0
    if (ds.featured && ds.frames != null && ds.fps != null && ds.fps > 0) {
      u.hours = (u.hours ?? 0) + ds.frames / ds.fps / 3600
    }
  }

  return Array.from(map.values())
}

const medals = [
  { label: '1st', bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800', badge: 'bg-amber-400 text-white', text: 'text-amber-700 dark:text-amber-400' },
  { label: '2nd', bg: 'bg-zinc-50 dark:bg-zinc-900', border: 'border-zinc-200 dark:border-zinc-700', badge: 'bg-zinc-400 text-white', text: 'text-zinc-500 dark:text-zinc-400' },
  { label: '3rd', bg: 'bg-orange-50 dark:bg-orange-950/20', border: 'border-orange-200 dark:border-orange-900', badge: 'bg-orange-300 text-white', text: 'text-orange-600 dark:text-orange-500' },
]

function CategoryPodium({
  title,
  entries,
}: {
  title: string
  entries: { username: string; value: string }[]
}) {
  return (
    <div>
      {title && (
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500 text-center">
          {title}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {entries.map((entry, i) => {
          if (i < 3) {
            const m = medals[i]
            return (
              <Link
                key={entry.username}
                href={`/user/${entry.username}`}
                className={`flex items-center gap-3 rounded-xl border ${m.bg} ${m.border} px-4 py-3 transition-shadow hover:shadow-sm`}
              >
                <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${m.badge}`}>
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-zinc-900 dark:text-zinc-50">
                  {entry.username}
                </span>
                <span className={`flex-shrink-0 text-sm font-medium ${m.text}`}>
                  {entry.value}
                </span>
              </Link>
            )
          }
          return (
            <Link
              key={entry.username}
              href={`/user/${entry.username}`}
              className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center text-xs font-medium text-zinc-400 dark:text-zinc-500">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-zinc-500 dark:text-zinc-400">
                {entry.username}
              </span>
              <span className="flex-shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                {entry.value}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default function Leaderboard({ datasets }: { datasets: Dataset[] }) {
  const [open, setOpen] = useState(true)
  const users = aggregateByUser(datasets)

  const topHours = [...users]
    .filter(u => u.hours != null)
    .sort((a, b) => (b.hours ?? 0) - (a.hours ?? 0))
    .slice(0, 10)
    .map(u => {
      const totalMinutes = Math.round((u.hours ?? 0) * 60)
      const h = Math.floor(totalMinutes / 60)
      const m = totalMinutes % 60
      const value = h > 0 ? (m > 0 ? `${h}h ${m}m` : `${h}h`) : `${m}m`
      return { username: u.username, value }
    })

  return (
    <div className={`flex-shrink-0 transition-all duration-300 ${open ? 'w-72' : 'w-10'}`}>
      <div className="sticky top-6">
        {open ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Top Contributors</h2>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">Featured</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                aria-label="Collapse leaderboard"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <CategoryPodium title="" entries={topHours} />
          </div>
        ) : (
          <button
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Expand leaderboard"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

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
  hours: number
}

function aggregateByUser(datasets: Dataset[]): UserStats[] {
  const map = new Map<string, { hours: number }>()

  for (const ds of datasets) {
    const username = ds.repo.split('/')[0]
    if (ds.featured && ds.frames != null && ds.fps != null && ds.fps > 0) {
      const h = ds.frames / ds.fps / 3600
      map.set(username, { hours: (map.get(username)?.hours ?? 0) + h })
    }
  }

  return Array.from(map.entries())
    .map(([username, { hours }]) => ({ username, hours }))
    .sort((a, b) => b.hours - a.hours)
}

function formatHours(hours: number): string {
  const totalMinutes = Math.round(hours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return h > 0 ? (m > 0 ? `${h}h ${m}m` : `${h}h`) : `${m}m`
}

const medalStyles = [
  { badge: 'bg-amber-400 text-white',  value: 'text-amber-600 dark:text-amber-400'  },
  { badge: 'bg-zinc-400 text-white',   value: 'text-zinc-500 dark:text-zinc-400'    },
  { badge: 'bg-orange-300 text-white', value: 'text-orange-600 dark:text-orange-400' },
]

export default function LeaderboardBar({ datasets }: { datasets: Dataset[] }) {
  const [expanded, setExpanded] = useState(false)

  const ranked = aggregateByUser(datasets)
  const top3   = ranked.slice(0, 3)
  const rest   = ranked.slice(3)

  if (top3.length === 0) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">

      {/* Full-screen expanded panel */}
      {expanded && (
        <div className="fixed inset-0 bg-white dark:bg-zinc-900 overflow-y-auto">
          <div className="mx-auto max-w-xl px-6 py-10">
            <h2 className="mb-8 text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 text-center">
              Top Contributors
            </h2>
            <div className="flex flex-col">
              {ranked.map((u, i) => {
                const m = i < 3 ? medalStyles[i] : null
                return (
                  <Link
                    key={u.username}
                    href={`/user/${u.username}`}
                    onClick={() => setExpanded(false)}
                    className="flex items-center gap-4 px-2 py-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors group border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                  >
                    {m ? (
                      <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${m.badge}`}>
                        {i + 1}
                      </span>
                    ) : (
                      <span className="w-6 text-center text-sm font-medium text-zinc-400 dark:text-zinc-500 flex-shrink-0">
                        {i + 1}
                      </span>
                    )}
                    <span className="flex-1 text-sm font-medium text-zinc-800 dark:text-zinc-100 group-hover:text-zinc-900 dark:group-hover:text-zinc-50 transition-colors">
                      {u.username}
                    </span>
                    <span className={`flex-shrink-0 text-sm tabular-nums ${m ? m.value : 'text-zinc-400 dark:text-zinc-500'}`}>
                      {formatHours(u.hours)}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Always-visible bar */}
      {!expanded && <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm shadow-[0_-4px_20px_rgba(0,0,0,0.07)]">
        <div className="mx-auto max-w-6xl px-6 py-3 flex items-center">

          <span className="flex-1 text-xs font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            Top Contributors
          </span>

          <div className="flex items-center divide-x divide-zinc-100 dark:divide-zinc-800">
            {top3.map((u, i) => {
              const m = medalStyles[i]
              return (
                <Link
                  key={u.username}
                  href={`/user/${u.username}`}
                  className="flex items-center gap-2.5 px-5 first:pl-0 last:pr-0 hover:opacity-75 transition-opacity"
                >
                  <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${m.badge}`}>
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100 whitespace-nowrap">
                    {u.username}
                  </span>
                  <span className={`text-xs font-medium tabular-nums ${m.value}`}>
                    {formatHours(u.hours)}
                  </span>
                </Link>
              )
            })}
          </div>

          <div className="flex-1 flex justify-end">
          {ranked.length > 3 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex-shrink-0 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {expanded ? 'Show less' : `+${rest.length} more`}
              <svg
                width="12" height="12" viewBox="0 0 16 16" fill="none"
                className={`transition-transform duration-200 ${expanded ? '' : 'rotate-180'}`}
              >
                <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
          </div>

        </div>
      </div>}

      {/* Collapse button shown when expanded */}
      {expanded && (
        <div className="fixed bottom-0 left-0 right-0 flex justify-center pb-4">
          <button
            onClick={() => setExpanded(false)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Show less
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}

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
    if (ds.frames != null && ds.fps != null && ds.fps > 0) {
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
      <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        {title}
      </p>
      <div className="flex flex-col gap-2">
        {entries.map((entry, i) => {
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
        })}
      </div>
    </div>
  )
}

export default function Leaderboard({ datasets }: { datasets: Dataset[] }) {
  const users = aggregateByUser(datasets)

  const topEpisodes = [...users]
    .sort((a, b) => b.episodes - a.episodes)
    .slice(0, 3)
    .map(u => ({ username: u.username, value: u.episodes.toLocaleString() + ' ep' }))

  const topHours = [...users]
    .filter(u => u.hours != null)
    .sort((a, b) => (b.hours ?? 0) - (a.hours ?? 0))
    .slice(0, 3)
    .map(u => ({ username: u.username, value: `~${Math.round((u.hours ?? 0) * 10) / 10}h` }))

  const topFeatured = [...users]
    .filter(u => u.featured > 0)
    .sort((a, b) => b.featured - a.featured)
    .slice(0, 3)
    .map(u => ({ username: u.username, value: u.featured + (u.featured === 1 ? ' dataset' : ' datasets') }))

  return (
    <section className="mb-12">
      <h2 className="mb-6 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Leaderboards
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <CategoryPodium title="Most Episodes" entries={topEpisodes} />
        <CategoryPodium title="Most Hours" entries={topHours} />
        <CategoryPodium title="Most Featured" entries={topFeatured} />
      </div>
    </section>
  )
}

import datasetsConfig from '@/public/datasets.json'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import UserDatasetGrid from './UserDatasetGrid'

interface DatasetInfo {
  episodes: number | null
  frames: number | null
  fps: number | null
}

async function fetchAvatarUrl(username: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://huggingface.co/api/users/${username}/overview`,
      { next: { revalidate: 3600 } }
    )
   if (!res.ok) return null
    const data = await res.json()
    const url = data.avatarUrl ?? null
    if (!url) return null
    // Handle relative URLs
    if (url.startsWith('/')) return `https://huggingface.co${url}`
    return url
  } catch {
    return null
  }
}

async function fetchDatasetInfo(repo: string): Promise<DatasetInfo> {
  try {
    const res = await fetch(
      `https://huggingface.co/datasets/${repo}/resolve/main/meta/info.json`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) return { episodes: null, frames: null, fps: null }
    const data = await res.json()
    return {
      episodes: data.total_episodes ?? null,
      frames: data.total_frames ?? null,
      fps: data.fps ?? null,
    }
  } catch {
    return { episodes: null, frames: null, fps: null }
  }
}

function computeRanks(
  targetUsername: string,
  allDatasets: Array<{ repo: string; featured: boolean; episodes: number | null; frames: number | null; fps: number | null }>
): { episodes: number | null; hours: number | null; featured: number | null } {
  const map = new Map<string, { episodes: number; hours: number | null; featured: number }>()

  for (const ds of allDatasets) {
    const user = ds.repo.split('/')[0]
    if (!map.has(user)) map.set(user, { episodes: 0, hours: null, featured: 0 })
    const u = map.get(user)!
    u.episodes += ds.episodes ?? 0
    u.featured += ds.featured ? 1 : 0
    if (ds.frames != null && ds.fps != null && ds.fps > 0) {
      u.hours = (u.hours ?? 0) + ds.frames / ds.fps / 3600
    }
  }

  const users = Array.from(map.values())

  const rankIn = (sorted: string[]) => {
    const pos = sorted.indexOf(targetUsername)
    return pos >= 0 && pos < 3 ? pos + 1 : null
  }

  const byEpisodes = [...map.entries()].sort((a, b) => b[1].episodes - a[1].episodes).map(([u]) => u)
  const byHours = [...map.entries()].filter(([, v]) => v.hours != null).sort((a, b) => (b[1].hours ?? 0) - (a[1].hours ?? 0)).map(([u]) => u)
  const byFeatured = [...map.entries()].filter(([, v]) => v.featured > 0).sort((a, b) => b[1].featured - a[1].featured).map(([u]) => u)

  // suppress unused variable warning
  void users

  return {
    episodes: rankIn(byEpisodes),
    hours: rankIn(byHours),
    featured: rankIn(byFeatured),
  }
}

const rankStyles: Record<number, { badge: string; card: string }> = {
  1: { badge: 'bg-amber-400 text-white', card: 'border-amber-200 dark:border-amber-800' },
  2: { badge: 'bg-zinc-400 text-white', card: 'border-zinc-300 dark:border-zinc-600' },
  3: { badge: 'bg-orange-300 text-white', card: 'border-orange-200 dark:border-orange-800' },
}

export default async function UserPage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params

  const userConfigs = datasetsConfig.filter(
    ds => ds.repo.split('/')[0] === username
  )

  if (userConfigs.length === 0) notFound()

  const [avatarUrl, allDatasets] = await Promise.all([
    fetchAvatarUrl(username),
    Promise.all(
      datasetsConfig.map(async ds => ({
        ...ds,
        ...(await fetchDatasetInfo(ds.repo)),
      }))
    ),
  ])

  const datasets = allDatasets.filter(ds => ds.repo.split('/')[0] === username)

  const totalEpisodes = datasets.reduce((sum, d) => sum + (d.episodes ?? 0), 0)

  const totalHours = (() => {
    let seconds = 0
    let hasData = false
    for (const d of datasets) {
      if (d.frames != null && d.fps != null && d.fps > 0) {
        seconds += d.frames / d.fps
        hasData = true
      }
    }
    if (!hasData) return null
    return Math.round((seconds / 3600) * 10) / 10
  })()

  const bimanualCount = datasets.filter(d => d.bimanual).length
  const singleArmCount = datasets.filter(d => !d.bimanual).length
  const simulatedCount = datasets.filter(d => d.simulation).length
  const featuredCount = datasets.filter(d => d.featured).length

  const ranks = computeRanks(username, allDatasets)

  const stats: Array<{ label: string; value: string; rank?: number | null }> = [
    { label: 'Datasets', value: datasets.length.toString() },
    { label: 'Episodes', value: totalEpisodes > 0 ? totalEpisodes.toLocaleString() : '—' },
    { label: 'Hours', value: totalHours != null ? `~${totalHours}h` : '—', rank: ranks.hours },
    { label: 'Bimanual', value: bimanualCount.toString() },
    { label: 'Single Arm', value: singleArmCount.toString() },
    { label: 'Simulated', value: simulatedCount.toString() },
    { label: 'Featured', value: featuredCount.toString() },
  ]

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <Link
          href="/datasets"
          className="mb-10 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 2L4 7l5 5" />
          </svg>
          All datasets
        </Link>

        <header className="mb-10 flex items-center gap-4">
          <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt={username} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xl font-semibold text-zinc-700 dark:text-zinc-300">
                {username[0].toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {username}
            </h1>
            <a
              href={`https://huggingface.co/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              huggingface.co/{username} ↗
            </a>
          </div>
        </header>

        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {stats.map(stat => {
            const rs = stat.rank ? rankStyles[stat.rank] : null
            return (
              <div
                key={stat.label}
                className={`relative rounded-xl border bg-white px-4 py-3 dark:bg-zinc-900 ${rs ? rs.card : 'border-zinc-200 dark:border-zinc-800'}`}
              >
                {rs && (
                  <span className={`absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${rs.badge}`}>
                    {stat.rank}
                  </span>
                )}
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </div>

        <UserDatasetGrid datasets={datasets} />
      </div>
    </div>
  )
}

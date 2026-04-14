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

  const [avatarUrl, datasets] = await Promise.all([
    fetchAvatarUrl(username),
    Promise.all(
      userConfigs.map(async ds => {
        const info = await fetchDatasetInfo(ds.repo)
        return { ...ds, ...info }
      })
    ),
  ])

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

  const stats = [
    { label: 'Datasets', value: datasets.length.toString() },
    { label: 'Episodes', value: totalEpisodes > 0 ? totalEpisodes.toLocaleString() : '—' },
    { label: 'Hours', value: totalHours != null ? `~${totalHours}h` : '—' },
    { label: 'Bimanual', value: bimanualCount.toString() },
    { label: 'Single Arm', value: singleArmCount.toString() },
    { label: 'Simulated', value: simulatedCount.toString() },
    { label: 'Featured', value: featuredCount.toString() },
  ]

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <Link
          href="/"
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
          {stats.map(stat => (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <UserDatasetGrid datasets={datasets} />
      </div>
    </div>
  )
}

import LazyVideo from '@/app/components/LazyVideo'

interface SpotlightProps {
  repo: string
  preview_key: string
  label: string
  description: string
  episodes: number | null
  frames: number | null
  fps: number | null
}

function hfUrl(repo: string) {
  return `https://huggingface.co/datasets/${repo}`
}

function previewUrl(repo: string, preview_key: string) {
  return `${hfUrl(repo)}/resolve/main/videos/${preview_key}/chunk-000/file-000.mp4`
}

export default function SpotlightDataset({
  repo,
  preview_key,
  label,
  description,
  episodes,
  frames,
  fps,
}: SpotlightProps) {
  const username = repo.split('/')[0]
  const hours =
    frames != null && fps != null && fps > 0
      ? Math.round((frames / fps / 3600) * 10) / 10
      : null

  return (
    <section className="mb-16">
      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 text-center">
        Spotlight Dataset
      </p>
      <a
        href={hfUrl(repo)}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto max-w-2xl block rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="aspect-video w-full bg-zinc-100 dark:bg-zinc-800">
          <LazyVideo src={previewUrl(repo, preview_key)} className="w-full h-full object-cover" />
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{label}</h3>
              <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-0.5">by {username}</p>
            </div>
            <span className="flex-shrink-0 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
              View on HF ↗
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4">{description}</p>
          <div className="flex gap-6">
            {episodes != null && (
              <div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">Episodes</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{episodes.toLocaleString()}</p>
              </div>
            )}
            {frames != null && (
              <div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">Frames</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{frames.toLocaleString()}</p>
              </div>
            )}
            {hours != null && (
              <div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">Duration</p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">~{hours}h</p>
              </div>
            )}
          </div>
        </div>
      </a>
    </section>
  )
}

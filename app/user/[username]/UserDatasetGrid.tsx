'use client'

import LazyVideo from '@/app/components/LazyVideo'

interface Dataset {
  repo: string
  preview_key: string
  episodes: number | null
  simulation: boolean
  bimanual: boolean
  featured: boolean
}

function hfUrl(repo: string) {
  return `https://huggingface.co/datasets/${repo}`
}

function previewUrl(repo: string, preview_key: string) {
  return `${hfUrl(repo)}/resolve/main/videos/${preview_key}/chunk-000/file-000.mp4`
}

export default function UserDatasetGrid({ datasets }: { datasets: Dataset[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {datasets.map(ds => (
        <a
          key={ds.repo}
          href={hfUrl(ds.repo)}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col rounded-xl border border-zinc-200 bg-white overflow-hidden transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="aspect-video w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <LazyVideo
              src={previewUrl(ds.repo, ds.preview_key)}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-1 p-4">
            <div className="flex items-center gap-1.5">
              {ds.featured && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                  Featured
                </span>
              )}
              {ds.simulation && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Sim
                </span>
              )}
              {ds.bimanual && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  Bimanual
                </span>
              )}
            </div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50 truncate group-hover:underline">
              {ds.repo.split('/')[1]}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {ds.episodes != null ? `${ds.episodes} episodes` : '—'}
            </p>
          </div>
        </a>
      ))}
    </div>
  )
}

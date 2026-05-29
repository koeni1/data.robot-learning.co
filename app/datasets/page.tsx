import Link from 'next/link'
import datasetsConfig from '@/public/datasets.json'
import DatasetExplorer from '@/app/components/DatasetExplorer'
import LeaderboardBar from '@/app/components/LeaderboardBar'

export default function DatasetsPage() {
  const datasets = datasetsConfig

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950 pb-20">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            ← Back
          </Link>
        </div>
        <header className="mb-10 text-center">
          <h1 className="text-6xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            All Datasets
          </h1>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            Browse and filter all recordings contributed to the TRLC-DK1 collection.
          </p>
        </header>
        <DatasetExplorer datasets={datasets} />
      </div>
      <LeaderboardBar datasets={datasets} />
    </div>
  )
}

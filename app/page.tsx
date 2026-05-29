import Link from 'next/link'
import datasetsConfig from '@/public/datasets.json'
import spotlightConfig from '@/public/spotlight.json'
import SpotlightVideo from '@/app/components/SpotlightVideo'

export default function Home() {
  const featuredDatasets = datasetsConfig.filter((ds) => ds.featured)

  const totalContributors = new Set(datasetsConfig.map((ds) => ds.repo.split('/')[0])).size
  const totalFeaturedFrames = featuredDatasets.reduce((sum, ds) => sum + (ds.frames ?? 0), 0)
  const totalFeaturedHours = featuredDatasets.reduce((sum, ds) => {
    if (ds.frames == null || ds.fps == null || ds.fps === 0) return sum
    return sum + ds.frames / ds.fps / 3600
  }, 0)

  const spotlightHours =
    spotlightConfig.frames != null && spotlightConfig.fps != null && spotlightConfig.fps > 0
      ? Math.round((spotlightConfig.frames / spotlightConfig.fps / 3600) * 10) / 10
      : null

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950">

      {/* ── Section 1: Hero ─────────────────────────────────────────── */}
      <section className="h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          The Robot Learning Company
        </p>
        <h1 className="text-7xl sm:text-8xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 leading-none">
          TRLC-DK1
          <br />
          <span className="text-zinc-400 dark:text-zinc-500">Datasets</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-zinc-500 dark:text-zinc-400">
          A curated collection of robot manipulation datasets recorded with the TRLC-DK1.
        </p>

        {/* Stat cards */}
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-10 py-6 min-w-44">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
              Hours of Data
            </p>
            <p className="text-5xl font-semibold text-zinc-900 dark:text-zinc-50">
              ~{Math.round(totalFeaturedHours)}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-10 py-6 min-w-44">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
              Total Frames
            </p>
            <p className="text-5xl font-semibold text-zinc-900 dark:text-zinc-50">
              {(totalFeaturedFrames / 1_000_000).toFixed(1)}M
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-10 py-6 min-w-44">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1">
              Contributors
            </p>
            <p className="text-5xl font-semibold text-zinc-900 dark:text-zinc-50">
              {totalContributors}
            </p>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href="#spotlight"
            className="rounded-xl bg-zinc-900 dark:bg-zinc-50 px-6 py-3 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
          >
            View Spotlight ↓
          </a>
          <Link
            href="/datasets"
            className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Browse All Datasets →
          </Link>
        </div>
      </section>

      {/* ── Section 2: Spotlight ─────────────────────────────────────── */}
      <section id="spotlight" className="min-h-screen flex flex-col justify-center px-6 py-24">
        <div className="mx-auto w-full max-w-5xl">
          <p className="mb-8 text-xs font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500 text-center">
            Spotlight Dataset
          </p>

          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">

              {/* Video */}
              <div className="relative aspect-video lg:aspect-auto lg:min-h-80 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <SpotlightVideo
                  src={`https://huggingface.co/datasets/${spotlightConfig.repo}/resolve/main/videos/${spotlightConfig.preview_key}/chunk-000/file-000.mp4`}
                />
              </div>

              {/* Info */}
              <div className="p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-1">
                    by {spotlightConfig.repo.split('/')[0]}
                  </p>
                  <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
                    {spotlightConfig.label}
                  </h2>
                  <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {spotlightConfig.description}
                  </p>
                </div>

                {/* Stats */}
                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-zinc-100 dark:border-zinc-800 pt-6">
                  {spotlightConfig.episodes != null && (
                    <div>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Episodes</p>
                      <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                        {spotlightConfig.episodes.toLocaleString()}
                      </p>
                    </div>
                  )}
                  {spotlightConfig.frames != null && (
                    <div>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Frames</p>
                      <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                        {(spotlightConfig.frames / 1_000).toFixed(0)}K
                      </p>
                    </div>
                  )}
                  {spotlightHours != null && (
                    <div>
                      <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">Duration</p>
                      <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                        ~{spotlightHours}h
                      </p>
                    </div>
                  )}
                </div>

                <a
                  href={`https://huggingface.co/datasets/${spotlightConfig.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors self-start"
                >
                  View on Hugging Face ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-30 flex flex-wrap justify-center gap-3">
          <a
            href="#"
            className="inline-flex items-center gap-2 text-base font-medium text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            ↑ Back
          </a>
        </div>
      </section>

    </div>
  )
}
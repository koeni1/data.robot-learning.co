'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import LazyVideo from '@/app/components/LazyVideo'

type SortKey = 'name' | 'episodes'
type SortDir = 'asc' | 'desc'
type ViewMode = 'grid' | 'list'

interface Dataset {
  repo: string
  episodes: number | null
  preview_key: string
  simulation: boolean
  bimanual: boolean
  featured: boolean
}

interface Filters {
  featuredOnly: boolean
  simulation: boolean | null
  bimanual: boolean | null
  minEpisodes: number | null
}

function hfUrl(repo: string) {
  return `https://huggingface.co/datasets/${repo}`
}

function previewUrl(repo: string, preview_key: string) {
  return `${hfUrl(repo)}/resolve/main/videos/${preview_key}/chunk-000/file-000.mp4`
}

export default function DatasetExplorer({ datasets }: { datasets: Dataset[] }) {
  const router = useRouter()
  const [sortKey, setSortKey] = useState<SortKey>('episodes')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [view, setView] = useState<ViewMode>('grid')
  const [filterOpen, setFilterOpen] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    featuredOnly: true,
    simulation: null,
    bimanual: null,
    minEpisodes: null,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const allUsernames = useMemo(() => {
    const names = Array.from(new Set(datasets.map(d => d.repo.split('/')[0])))
    return names.sort((a, b) => a.localeCompare(b))
  }, [datasets])

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return allUsernames
    const q = searchQuery.toLowerCase()
    return allUsernames.filter(n => n.toLowerCase().includes(q))
  }, [allUsernames, searchQuery])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFilterOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters(f => ({ ...f, [key]: value }))
  }

  const activeFilterCount = [
    filters.featuredOnly,
    filters.simulation !== null,
    filters.bimanual !== null,
    filters.minEpisodes !== null,
  ].filter(Boolean).length

  const sorted = useMemo(() => {
    let result = datasets
    if (filters.featuredOnly) result = result.filter(d => d.featured)
    if (filters.simulation !== null) result = result.filter(d => d.simulation === filters.simulation)
    if (filters.bimanual !== null) result = result.filter(d => d.bimanual === filters.bimanual)
    if (filters.minEpisodes !== null) result = result.filter(d => (d.episodes ?? 0) >= filters.minEpisodes!)
    return [...result].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'episodes') return mul * ((a.episodes ?? -1) - (b.episodes ?? -1))
      return mul * a.repo.localeCompare(b.repo)
    })
  }, [datasets, filters, sortKey, sortDir])

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span className="text-zinc-400">↕</span>
    return <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const btnBase = 'flex items-center gap-1 px-3 py-1.5 rounded-full border transition-colors text-sm'
  const btnActive = 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
  const btnInactive = 'border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500'

  const optionActive = 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
  const optionInactive = 'border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500'
  const optionBase = 'px-3 py-1 rounded-full border text-sm transition-colors cursor-pointer'

  return (
    <div className="w-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-6 text-sm">

        {/* Contributor search */}
        <div className="relative" ref={searchRef}>
          <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900 focus-within:border-zinc-400 dark:focus-within:border-zinc-500 transition-colors">
            <SearchIcon />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search contributors…"
              value={searchQuery}
              className="w-36 bg-transparent text-zinc-700 placeholder-zinc-400 outline-none dark:text-zinc-300 dark:placeholder-zinc-600"
              onChange={e => { setSearchQuery(e.target.value); setSearchOpen(true); setActiveIdx(-1) }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={e => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, suggestions.length - 1)) }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)) }
                else if (e.key === 'Enter' && suggestions.length > 0) {
                  const name = activeIdx >= 0 ? suggestions[activeIdx] : suggestions[0]
                  router.push(`/user/${name}`)
                  setSearchOpen(false)
                  setSearchQuery('')
                }
                else if (e.key === 'Escape') { setSearchOpen(false); searchInputRef.current?.blur() }
              }}
            />
          </div>
          {searchOpen && suggestions.length > 0 && (
            <ul className="absolute left-0 top-full z-20 mt-2 max-h-56 w-48 overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
              {suggestions.map((name, i) => (
                <li key={name}>
                  <button
                    onMouseDown={() => { router.push(`/user/${name}`); setSearchOpen(false); setSearchQuery('') }}
                    onMouseEnter={() => setActiveIdx(i)}
                    className={`w-full px-4 py-2 text-left text-sm transition-colors ${i === activeIdx ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'}`}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Filter dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setFilterOpen(o => !o)}
            className={`${btnBase} ${filterOpen ? btnActive : btnInactive}`}
          >
            <FilterIcon />
            Filter
            {activeFilterCount > 0 && (
              <span className={`ml-1 flex h-4 w-4 items-center justify-center rounded-full text-xs ${filterOpen ? 'bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100' : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'}`}>
                {activeFilterCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <div className="absolute left-0 top-full z-20 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
              {/* Featured */}
              <div className="mb-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Show</p>
                <div className="flex gap-2">
                  <button onClick={() => setFilter('featuredOnly', true)} className={`${optionBase} ${filters.featuredOnly ? optionActive : optionInactive}`}>Featured</button>
                  <button onClick={() => setFilter('featuredOnly', false)} className={`${optionBase} ${!filters.featuredOnly ? optionActive : optionInactive}`}>All</button>
                </div>
              </div>

              {/* Simulation */}
              <div className="mb-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Simulation</p>
                <div className="flex gap-2">
                  <button onClick={() => setFilter('simulation', null)} className={`${optionBase} ${filters.simulation === null ? optionActive : optionInactive}`}>Any</button>
                  <button onClick={() => setFilter('simulation', false)} className={`${optionBase} ${filters.simulation === false ? optionActive : optionInactive}`}>Real</button>
                  <button onClick={() => setFilter('simulation', true)} className={`${optionBase} ${filters.simulation === true ? optionActive : optionInactive}`}>Sim</button>
                </div>
              </div>

              {/* Bimanual */}
              <div className="mb-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Arms</p>
                <div className="flex gap-2">
                  <button onClick={() => setFilter('bimanual', null)} className={`${optionBase} ${filters.bimanual === null ? optionActive : optionInactive}`}>Any</button>
                  <button onClick={() => setFilter('bimanual', true)} className={`${optionBase} ${filters.bimanual === true ? optionActive : optionInactive}`}>Bimanual</button>
                  <button onClick={() => setFilter('bimanual', false)} className={`${optionBase} ${filters.bimanual === false ? optionActive : optionInactive}`}>Single</button>
                </div>
              </div>

              {/* Min episodes */}
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Min episodes</p>
                <div className="flex gap-2 flex-wrap">
                  {([null, 50, 100, 200] as (number | null)[]).map(n => (
                    <button key={String(n)} onClick={() => setFilter('minEpisodes', n)} className={`${optionBase} ${filters.minEpisodes === n ? optionActive : optionInactive}`}>
                      {n === null ? 'Any' : `${n}+`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sort */}
        <span className="text-zinc-500 dark:text-zinc-400">Sort by</span>
        {(['name', 'episodes'] as SortKey[]).map(key => (
          <button
            key={key}
            onClick={() => handleSort(key)}
            className={`${btnBase} ${sortKey === key ? btnActive : btnInactive}`}
          >
            {key === 'name' ? 'Name' : 'Episodes'}
            <SortIcon col={key} />
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setView('grid')}
            title="Grid view"
            className={`${btnBase} ${view === 'grid' ? btnActive : btnInactive}`}
          >
            <GridIcon />
          </button>
          <button
            onClick={() => setView('list')}
            title="List view"
            className={`${btnBase} ${view === 'list' ? btnActive : btnInactive}`}
          >
            <ListIcon />
          </button>
          <span className="ml-2 text-zinc-400 dark:text-zinc-500">
            {sorted.length} datasets
          </span>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map(ds => (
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
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
                  {ds.repo.split('/')[0]}/
                </p>
                <p className="font-medium text-zinc-900 dark:text-zinc-50 truncate group-hover:underline">
                  {ds.repo.split('/')[1]}
                </p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {ds.episodes != null ? `${ds.episodes} episodes` : '—'}
                </p>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {sorted.map(ds => (
            <a
              key={ds.repo}
              href={hfUrl(ds.repo)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
              <div className="h-14 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <LazyVideo
                  src={previewUrl(ds.repo, ds.preview_key)}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {ds.repo.split('/')[0]}/
                </p>
                <p className="font-medium text-zinc-900 dark:text-zinc-50 truncate group-hover:underline">
                  {ds.repo.split('/')[1]}
                </p>
              </div>
              <p className="flex-shrink-0 text-sm text-zinc-500 dark:text-zinc-400">
                {ds.episodes != null ? `${ds.episodes} episodes` : '—'}
              </p>
              <svg className="h-4 w-4 flex-shrink-0 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 text-zinc-400">
      <circle cx="6" cy="6" r="4.5" />
      <path d="M9.5 9.5L13 13" />
    </svg>
  )
}

function FilterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 2.5h12M3.5 7h7M6 11.5h2" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="0" y="0" width="6" height="6" rx="1" />
      <rect x="8" y="0" width="6" height="6" rx="1" />
      <rect x="0" y="8" width="6" height="6" rx="1" />
      <rect x="8" y="8" width="6" height="6" rx="1" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="0" y="1" width="14" height="2" rx="1" />
      <rect x="0" y="6" width="14" height="2" rx="1" />
      <rect x="0" y="11" width="14" height="2" rx="1" />
    </svg>
  )
}

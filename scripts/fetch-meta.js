#!/usr/bin/env node
// Fetches HuggingFace meta (episodes, frames, fps) for every dataset and
// writes it back into public/datasets.json and public/spotlight.json.
// Run with: npm run fetch-meta

const fs = require('fs')
const path = require('path')

const datasetsPath = path.join(__dirname, '../public/datasets.json')
const spotlightPath = path.join(__dirname, '../public/spotlight.json')

async function fetchMeta(repo) {
  try {
    const res = await fetch(
      `https://huggingface.co/datasets/${repo}/resolve/main/meta/info.json`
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

async function main() {
  const datasets = JSON.parse(fs.readFileSync(datasetsPath, 'utf8'))
  const spotlight = JSON.parse(fs.readFileSync(spotlightPath, 'utf8'))

  console.log(`Fetching meta for ${datasets.length} datasets…`)

  const updated = await Promise.all(
    datasets.map(async (ds, i) => {
      const meta = await fetchMeta(ds.repo)
      process.stdout.write(`  [${i + 1}/${datasets.length}] ${ds.repo}\n`)
      return { ...ds, ...meta }
    })
  )

  fs.writeFileSync(datasetsPath, JSON.stringify(updated, null, 2) + '\n')
  console.log('✓ datasets.json updated')

  const spotlightMeta = await fetchMeta(spotlight.repo)
  const updatedSpotlight = { ...spotlight, ...spotlightMeta }
  fs.writeFileSync(spotlightPath, JSON.stringify(updatedSpotlight, null, 2) + '\n')
  console.log('✓ spotlight.json updated')
}

main().catch((err) => { console.error(err); process.exit(1) })

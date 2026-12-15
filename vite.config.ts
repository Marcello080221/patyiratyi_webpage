import { accessSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { places } from './src/geography.ts'
import { credits, regionScenes, seasons } from './src/sceneAssets.ts'

export default defineConfig({
  plugins: [react(), {
    name: 'verify-scene-assets',
    apply: 'build',
    buildStart() {
      const scenes = new Set([
        ...regionScenes,
        ...seasons.map(season => 'valley-' + season),
        ...Object.values(places).map(([, image]) => image),
      ])
      for (const scene of scenes) accessSync(resolve('public/art', scene + '.webp'))
      for (const file of Object.values(credits)) accessSync(resolve('public', file))
    },
  }],
})

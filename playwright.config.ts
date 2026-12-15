import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  outputDir: './node_modules/.cache/pecsetvaros-browser',
  use: {baseURL:'http://127.0.0.1:4187',channel:'chrome',headless:true},
  projects: [
    {name:'asztali',use:{viewport:{width:1440,height:900}}},
    {name:'mobil',use:{...devices['Pixel 7'],defaultBrowserType:'chromium',channel:'chrome'}},
  ],
  webServer:{
    command:process.env.BASELINE?'npm run preview -- --outDir node_modules/.cache/initial-build --host 127.0.0.1 --port 4187 --strictPort':'npm run build && npm run preview -- --host 127.0.0.1 --port 4187 --strictPort',
    url:'http://127.0.0.1:4187',
    env:{VITE_SUPABASE_URL:'',VITE_SUPABASE_PUBLISHABLE_KEY:''},
    reuseExistingServer:false,
  },
})

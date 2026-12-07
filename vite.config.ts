import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, lazyPlugins } from 'vite-plus'

const sourceInputs = [
  'src/**',
  'tests/**',
  'scripts/**',
  'public/**',
  '*.{ts,tsx,js,jsx,mjs,cjs,mts,cts,json,html}',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml'
]

// https://vite.dev/config/
export default defineConfig({
  server: {
    watch: {
      ignored: [
        /(^|[\\/])\.playwright-(results|report)([\\/]|$)/,
        '**/.local-media/**',
        '**/.local-tools/**',
        '**/.playwright-results/**',
        '**/.playwright-report/**'
      ]
    }
  },
  test: {
    include: [
      'tests/unit/**/*.{test,spec}.{ts,tsx}',
      'tests/integration/**/*.{test,spec}.{ts,tsx}'
    ],
    exclude: ['tests/e2e/**']
  },
  staged: {
    '!{.agents,.claude,.aiassistant,.continue,.junie,.stitch,.impeccable}/**':
      'biome check --write --no-errors-on-unmatched'
  },
  plugins: lazyPlugins(() => [react({ compiler: true }), tailwindcss()]),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  run: {
    tasks: {
      build: {
        command: 'tsc -b && vp build && vpx scripts/check-production-build.ts',
        cache: {
          input: sourceInputs,
          output: [
            { auto: true },
            '!node_modules/.tmp/**',
            '!.playwright-results/**',
            '!.playwright-report/**'
          ]
        }
      },
      tsc: {
        command: 'tsc --build --noEmit',
        cache: {
          input: sourceInputs,
          output: [
            { auto: true },
            '!node_modules/.tmp/**',
            '!.playwright-results/**',
            '!.playwright-report/**'
          ]
        }
      },
      test: {
        command: 'vp test',
        cache: {
          input: sourceInputs,
          env: ['FFMPEG_PATH', 'FFPROBE_PATH']
        }
      },
      'test:e2e': {
        command: 'vpr build && playwright test',
        cache: {
          input: sourceInputs,
          env: ['CI'],
          // Playwright artifacts are disposable. Replaying the cached terminal
          // output is enough; restoring stale reports would only confuse runs.
          output: []
        }
      },
      'lint:tailwind': {
        command:
          'vpx tailwind-lint --config ./src/global.css "src/**/*.{ts,tsx}"',
        cache: { input: sourceInputs }
      }
    }
  }
})

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { build, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'

const root = resolve('resources/assets')
const src = resolve(root, 'src')
const outDir = resolve('public/app')
const twig = resolve('resources/views/assets')
const origin = 'http://localhost:8080'
const classicScripts = ['meta', 'sw']
const entries = {
  app: 'src/index.tsx',
  home: 'src/scripts/entries/homePage.ts',
  style: 'src/styles/style.css',
  'home-css': 'src/styles/home.css',
  spectre: 'src/styles/setup.css',
}

async function writeTemplates(manifest) {
  const runtime = await buildPluginRuntime(!manifest)

  await mkdir(twig, { recursive: true })
  for (const [name, entry] of Object.entries(entries)) {
    const url = manifest
      ? '{{ cdn_base }}/app/' + manifest[entry].file
      : origin + '/' + (name === 'app' ? 'dev.js' : entry)
    const html = entry.endsWith('.css')
      ? '<link rel="stylesheet" href="' + url + '" crossorigin="anonymous">'
      : '<script type="module" src="' +
        url +
        '" crossorigin="anonymous"></script>'
    const before =
      name === 'app'
        ? '<script src="{{ cdn_base }}/app/' +
          runtime +
          '" crossorigin="anonymous"></script>\n'
        : ''
    await writeFile(resolve(twig, name + '.twig'), before + html + '\n')
  }
}

async function buildPluginRuntime(dev) {
  const [bundle] = await build({
    configFile: false,
    publicDir: false,
    oxc: { jsx: { development: dev } },
    define: {
      'process.env.NODE_ENV': JSON.stringify(
        dev ? 'development' : 'production',
      ),
    },
    resolve: { alias: { '@': src } },
    build: {
      outDir,
      emptyOutDir: false,
      lib: {
        entry: resolve(src, 'scripts/entries/plugins.ts'),
        formats: ['iife'],
        name: 'pluginRuntime',
        fileName: () => 'plugins.[hash:7].js',
      },
    },
  })
  return bundle.output[0].fileName
}

// These scripts must run without module imports, at their original root URLs.
async function buildClassic(name, dev) {
  await build({
    configFile: false,
    publicDir: false,
    define: {
      'process.env.NODE_ENV': JSON.stringify(
        dev ? 'development' : 'production',
      ),
    },
    build: {
      outDir: 'public',
      emptyOutDir: false,
      lib: {
        entry: resolve(src, 'scripts/entries', name + '.ts'),
        formats: ['iife'],
        name,
        fileName: () => name + '.js',
      },
    },
  })
}

function twigAssets() {
  let simple = false
  return {
    name: 'twig-assets',
    configResolved(config) {
      simple = config.mode === 'simple'
    },
    async configureServer(server) {
      for (const name of classicScripts) await buildClassic(name, true)
      await writeTemplates()
      server.watcher.on('change', async (file) => {
        for (const name of classicScripts) {
          if (resolve(file) === resolve(src, 'scripts/entries', name + '.ts')) {
            await buildClassic(name, true)
            server.ws.send({ type: 'full-reload' })
          }
        }
      })
    },
    async writeBundle() {
      for (const name of classicScripts) await buildClassic(name, false)
      await copyFile(resolve(src, 'images/favicon.ico'), 'public/favicon.ico')
      if (!simple) {
        for (const file of ['bg.webp', 'favicon.ico']) {
          await copyFile(resolve(src, 'images', file), resolve(outDir, file))
        }
      }
      const manifest = await readFile(
        resolve(outDir, '.vite/manifest.json'),
        'utf8',
      )
      await writeTemplates(JSON.parse(manifest))
    },
  }
}

export default defineConfig({
  root,
  publicDir: false,
  base: './',
  plugins: [react(), wasm(), twigAssets()],
  server: { host: 'localhost', port: 8080, strictPort: true, origin },
  define: {
    global: 'globalThis',
    // cac reads platform metadata even in the browser terminal.
    'window.Deno': 'false',
    'process.env': '{}',
    'process.argv': '[]',
    'process.arch': '"wasm"',
    'process.version': '""',
    'process.platform': '"browser"',
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'jquery', '@emotion/react'],
    alias: [
      { find: '@', replacement: src },
      // The blocking plugin script loads React before the app modules.
      {
        find: /^react$/,
        replacement: resolve(src, 'scripts/bootstrap/react.cjs'),
      },
      {
        find: /^react-dom(\/client)?$/,
        replacement: resolve(src, 'scripts/bootstrap/react-dom.cjs'),
      },
      {
        find: /^(jquery|bootstrap)$/,
        replacement: resolve(src, 'scripts/bootstrap/jquery.ts'),
      },
      {
        find: 'readline',
        replacement: resolve(src, 'scripts/cli/readline.ts'),
      },
      { find: 'prompts', replacement: 'prompts/lib/index.js' },
      // cac's ESM entry also writes to module.exports.
      {
        find: 'cac',
        replacement: createRequire(import.meta.url).resolve('cac'),
      },
      // Use Three's source modules so shader strings can be cached separately.
      { find: /^three$/, replacement: 'three/src/Three.js' },
    ],
  },
  optimizeDeps: {
    entries: ['dev.js', 'src/**/*.tsx', entries.home],
    include: [
      'cac',
      'react',
      'react-dom',
      'react-dom/client',
      'nanoid',
      '@emotion/react',
      '@emotion/react/jsx-dev-runtime',
      '@emotion/styled',
      'react-autosuggest',
      'reaptcha',
    ],
    exclude: ['blessing-skin-shell'],
  },
  build: {
    outDir,
    emptyOutDir: true,
    assetsDir: '',
    manifest: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'zrender', test: /node_modules[\\/]zrender[\\/]/ },
            { name: 'shaders', test: /\.glsl\.js$/ },
          ],
        },
        // The existing service worker matches seven word characters per hash.
        hashCharacters: 'base36',
        entryFileNames: '[name].[hash:7].js',
        chunkFileNames: '[name].[hash:7].js',
        assetFileNames: '[name].[hash:7][extname]',
      },
      input: Object.fromEntries(
        Object.entries(entries).map(([k, v]) => [k, resolve(root, v)]),
      ),
    },
  },
})

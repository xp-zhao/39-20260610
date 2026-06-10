import { defineConfig } from 'vite'
import type { UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import qiankun from 'vite-plugin-qiankun'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'

interface RegistryItem {
  name: string
  port: number
  activeRule: string
}

interface RegistryData {
  mainApp: RegistryItem
  subApps: RegistryItem[]
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

function loadRegistry(): RegistryData {
  const jsonPath = resolve(__dirname, 'apps-registry.json')
  return JSON.parse(readFileSync(jsonPath, 'utf-8'))
}

const registry = loadRegistry()

export function createMainAppConfig(): UserConfig {
  const { port } = registry.mainApp
  return defineConfig({
    plugins: [vue()],
    resolve: {
      alias: {
        '@': resolve(process.cwd(), 'src')
      }
    },
    server: {
      port,
      strictPort: true,
      cors: true
    }
  })
}

export function createSubAppConfig(name: string): UserConfig {
  const app = registry.subApps.find(item => item.name === name)
  if (!app) {
    throw new Error(`[shared/vite-config] Unknown sub-app: "${name}"`)
  }
  return defineConfig({
    base: '/',
    plugins: [
      vue(),
      qiankun(name, {
        useDevMode: true
      })
    ],
    resolve: {
      alias: {
        '@': resolve(process.cwd(), 'src')
      }
    },
    server: {
      port: app.port,
      strictPort: true,
      cors: true,
      headers: {
        'Access-Control-Allow-Origin': '*'
      }
    }
  })
}

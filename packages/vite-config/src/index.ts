import { defineConfig, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import qiankun from 'vite-plugin-qiankun'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export interface AppPorts {
  'main-app': number
  'sub-app-1': number
  'sub-app-2': number
  'sub-app-3': number
  [key: string]: number
}

export type AppName = keyof AppPorts

let cachedBasePorts: AppPorts | null = null
let cachedRuntimePorts: AppPorts | null = null

export function loadBasePorts(projectRoot?: string): AppPorts {
  if (cachedBasePorts) {
    return cachedBasePorts
  }

  const root = projectRoot || resolve(__dirname, '../../..')
  const portsPath = resolve(root, 'config/ports.json')
  const portsJson = fs.readFileSync(portsPath, 'utf-8')
  cachedBasePorts = JSON.parse(portsJson) as AppPorts
  return cachedBasePorts
}

export function loadRuntimePorts(projectRoot?: string): AppPorts | null {
  if (cachedRuntimePorts) {
    return cachedRuntimePorts
  }

  const root = projectRoot || resolve(__dirname, '../../..')
  const runtimePortsPath = resolve(root, '.runtime/ports.json')
  if (!fs.existsSync(runtimePortsPath)) {
    return null
  }

  try {
    const portsJson = fs.readFileSync(runtimePortsPath, 'utf-8')
    cachedRuntimePorts = JSON.parse(portsJson) as AppPorts
    return cachedRuntimePorts
  } catch {
    return null
  }
}

export function loadAppPorts(projectRoot?: string): AppPorts {
  const runtimePorts = loadRuntimePorts(projectRoot)
  if (runtimePorts) {
    return runtimePorts
  }
  return loadBasePorts(projectRoot)
}

export function getAppPort(appName: AppName, projectRoot?: string): number {
  const ports = loadAppPorts(projectRoot)
  return ports[appName]
}

export function getAppEntry(appName: AppName, host = 'localhost', projectRoot?: string): string {
  const port = getAppPort(appName, projectRoot)
  return `http://${host}:${port}/`
}

export interface CreateViteConfigOptions {
  port: number
  appName?: string
  isQiankun?: boolean
  root?: string
  projectRoot?: string
  additionalConfig?: UserConfig
}

export function createViteConfig(options: CreateViteConfigOptions) {
  const {
    port,
    appName,
    isQiankun = false,
    root = process.cwd(),
    projectRoot = resolve(root, '..'),
    additionalConfig = {}
  } = options

  const plugins = [vue()]
  const appPorts = loadAppPorts(projectRoot)

  if (isQiankun && appName) {
    plugins.push(qiankun(appName, { useDevMode: true }))
  }

  return defineConfig({
    base: '/',
    plugins,
    resolve: {
      alias: {
        '@': resolve(root, 'src'),
        '@shared/utils': resolve(projectRoot, 'packages/shared/src'),
        '@shared/vite-config': resolve(projectRoot, 'packages/vite-config/src')
      }
    },
    css: {
      postcss: resolve(projectRoot, 'postcss.config.mjs')
    },
    define: {
      __APP_PORTS__: JSON.stringify(appPorts)
    },
    server: {
      port,
      strictPort: true,
      cors: true,
      ...(isQiankun
        ? {
            headers: {
              'Access-Control-Allow-Origin': '*'
            }
          }
        : {})
    },
    ...additionalConfig
  })
}

export function createMainAppConfig(port: number, additionalConfig?: UserConfig) {
  return createViteConfig({
    port,
    isQiankun: false,
    additionalConfig
  })
}

export function createSubAppConfig(
  appName: AppName,
  port: number,
  additionalConfig?: UserConfig
) {
  return createViteConfig({
    port,
    appName,
    isQiankun: true,
    additionalConfig
  })
}

export function defineMainAppConfig(additionalConfig?: UserConfig) {
  const port = getAppPort('main-app')
  return createMainAppConfig(port, additionalConfig)
}

export function defineSubAppConfig(
  appName: AppName,
  additionalConfig?: UserConfig
) {
  const port = getAppPort(appName)
  return createSubAppConfig(appName, port, additionalConfig)
}

import { defineConfig, UserConfig, PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { getAppPort, getResolvedApps } from './apps.config.js'

interface AppConfigOptions {
  isMainApp?: boolean
  appName: string
  plugins?: PluginOption[]
}

export function createViteConfig(options: AppConfigOptions): UserConfig {
  const { isMainApp = false, appName, plugins: extraPlugins = [] } = options
  const port = getAppPort(appName)
  const resolvedApps = getResolvedApps()

  const define: Record<string, string> = {}
  if (isMainApp) {
    define.__APPS_CONFIG__ = JSON.stringify(resolvedApps)
  }

  const plugins: PluginOption[] = [vue(), ...extraPlugins]

  return defineConfig({
    base: isMainApp ? undefined : '/',
    plugins,
    define,
    resolve: {
      alias: {
        '@': resolve(process.cwd(), 'src')
      }
    },
    server: {
      port,
      strictPort: true,
      cors: true,
      headers: isMainApp ? undefined : {
        'Access-Control-Allow-Origin': '*'
      }
    }
  })
}

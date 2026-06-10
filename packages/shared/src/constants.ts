import baseAppPorts from '../../../config/ports.json' assert { type: 'json' }

export const INITIAL_GLOBAL_STATE = {
  user: null,
  theme: 'light',
  count: 0
} as const

declare const __APP_PORTS__: Record<string, number> | undefined

export const APP_PORTS = (typeof __APP_PORTS__ !== 'undefined'
  ? __APP_PORTS__
  : baseAppPorts) as typeof baseAppPorts & {
  'main-app': number
  'sub-app-1': number
  'sub-app-2': number
  'sub-app-3': number
}

export type AppName = keyof typeof APP_PORTS

export const getAppPort = (appName: AppName): number => {
  return APP_PORTS[appName]
}

export const getAppEntry = (appName: AppName, host = 'localhost'): string => {
  return `http://${host}:${APP_PORTS[appName]}/`
}

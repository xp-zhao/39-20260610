export interface AppConfig {
  name: string
  port: number
  activeRule: string
  container: string
}

export const APPS: Record<string, AppConfig> = {
  main: {
    name: 'main-app',
    port: 8000,
    activeRule: '/',
    container: '#app'
  },
  sub1: {
    name: 'sub-app-1',
    port: 8001,
    activeRule: '/app1',
    container: '#micro-container'
  },
  sub2: {
    name: 'sub-app-2',
    port: 8002,
    activeRule: '/app2',
    container: '#micro-container'
  },
  sub3: {
    name: 'sub-app-3',
    port: 8003,
    activeRule: '/app3',
    container: '#micro-container'
  }
}

declare const __APPS_CONFIG__: Record<string, AppConfig> | undefined

const getRuntimeApps = (): Record<string, AppConfig> => {
  if (typeof __APPS_CONFIG__ !== 'undefined') {
    return __APPS_CONFIG__
  }
  return APPS
}

export const getMicroApps = () => {
  const appsConfig = getRuntimeApps()
  return Object.entries(appsConfig)
    .filter(([key]) => key !== 'main')
    .map(([, app]) => ({
      name: app.name,
      entry: `http://localhost:${app.port}/`,
      container: app.container,
      activeRule: app.activeRule
    }))
}

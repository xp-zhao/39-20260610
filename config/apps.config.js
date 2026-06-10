export const APPS = {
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

const getEnvPort = (appName) => {
  const envKey = `${appName.toUpperCase().replace(/-/g, '_')}_PORT`
  return process.env[envKey] ? parseInt(process.env[envKey], 10) : null
}

export const getAppPort = (appName) => {
  const app = Object.values(APPS).find(a => a.name === appName)
  const envPort = getEnvPort(appName)
  return envPort ?? app?.port
}

export const getResolvedApps = () => {
  const resolved = {}
  for (const [key, app] of Object.entries(APPS)) {
    const envPort = getEnvPort(app.name)
    resolved[key] = {
      ...app,
      port: envPort ?? app.port
    }
  }
  return resolved
}

export const getMicroApps = (appsConfig = APPS) => {
  return Object.entries(appsConfig)
    .filter(([key]) => key !== 'main')
    .map(([, app]) => ({
      name: app.name,
      entry: `http://localhost:${app.port}/`,
      container: app.container,
      activeRule: app.activeRule
    }))
}

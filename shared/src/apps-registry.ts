import registryData from './apps-registry.json'

export interface AppRegistryItem {
  name: string
  port: number
  activeRule: string
}

export interface AppRegistry {
  mainApp: AppRegistryItem
  subApps: AppRegistryItem[]
}

export const appRegistry: AppRegistry = registryData as AppRegistry

export function getSubAppConfig(name: string): AppRegistryItem {
  const app = appRegistry.subApps.find(item => item.name === name)
  if (!app) {
    throw new Error(`[shared] Unknown sub-app: "${name}". Registered: ${appRegistry.subApps.map(a => a.name).join(', ')}`)
  }
  return app
}

export function getMainAppConfig(): AppRegistryItem {
  return appRegistry.mainApp
}

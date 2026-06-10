import type { RegistrableApp } from 'qiankun'
import { appRegistry } from 'shared'
import { getGlobalState } from '../store/globalState'

export interface MicroApp {
  name: string
  entry: string
  container: string
  activeRule: string
  props?: Record<string, unknown>
}

const apps: MicroApp[] = appRegistry.subApps.map(({ name, port, activeRule }) => ({
  name,
  entry: `http://localhost:${port}/`,
  container: '#micro-container',
  activeRule
}))

export const getAppsWithProps = (): RegistrableApp<Record<string, unknown>>[] => {
  const globalState = getGlobalState()

  return apps.map(app => ({
    ...app,
    props: {
      ...app.props,
      ...globalState
    }
  }))
}

export default apps

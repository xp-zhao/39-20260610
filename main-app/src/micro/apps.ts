import type { RegistrableApp } from 'qiankun'
import { getGlobalState } from '../store/globalState'
import { getMicroApps } from '../../../config/apps.config'

export interface MicroApp {
  name: string
  entry: string
  container: string
  activeRule: string
  props?: Record<string, unknown>
}

const apps: MicroApp[] = getMicroApps()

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

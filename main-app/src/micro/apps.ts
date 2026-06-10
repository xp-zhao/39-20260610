import type { RegistrableApp } from 'qiankun'
import { getGlobalState } from '../store/globalState'
import { getAppEntry, type AppName } from '@shared/utils'

export interface MicroApp {
  name: AppName
  entry: string
  container: string
  activeRule: string
  props?: Record<string, unknown>
}

const apps: MicroApp[] = [
  {
    name: 'sub-app-1',
    entry: getAppEntry('sub-app-1'),
    container: '#micro-container',
    activeRule: '/app1'
  },
  {
    name: 'sub-app-2',
    entry: getAppEntry('sub-app-2'),
    container: '#micro-container',
    activeRule: '/app2'
  },
  {
    name: 'sub-app-3',
    entry: getAppEntry('sub-app-3'),
    container: '#micro-container',
    activeRule: '/app3'
  }
]

// 为每个子应用添加全局状态通信的 props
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

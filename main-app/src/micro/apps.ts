import type { RegistrableApp } from 'qiankun'
import { getDevEntry, type SubAppName } from '../../../shared/ports'
import { getGlobalState } from '../store/globalState'

export interface MicroApp {
  name: string
  entry: string
  container: string
  activeRule: string
  props?: Record<string, unknown>
}

interface MicroAppDef {
  name: SubAppName
  activeRule: string
}

// 子应用注册定义：entry 不再硬编码，统一从 shared/ports 计算
const defs: MicroAppDef[] = [
  { name: 'sub-app-1', activeRule: '/app1' },
  { name: 'sub-app-2', activeRule: '/app2' },
  { name: 'sub-app-3', activeRule: '/app3' },
]

const apps: MicroApp[] = defs.map(({ name, activeRule }) => ({
  name,
  entry: getDevEntry(name),
  container: '#micro-container',
  activeRule,
}))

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

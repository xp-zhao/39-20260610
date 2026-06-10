/**
 * 全工程开发端口的唯一真源（single source of truth）。
 * Vite 工厂与主应用 micro 注册都必须从此读取，禁止再硬编码端口。
 */
export const PORTS = {
  'main-app': 8000,
  'sub-app-1': 8001,
  'sub-app-2': 8002,
  'sub-app-3': 8003,
} as const

export type AppName = keyof typeof PORTS
export type SubAppName = Exclude<AppName, 'main-app'>

/** 获取子应用在开发环境下的 entry URL */
export const getDevEntry = (name: SubAppName) =>
  `http://localhost:${PORTS[name]}/`

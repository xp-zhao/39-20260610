import { defineConfig, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import qiankun from 'vite-plugin-qiankun'
import { resolve } from 'path'
import { PORTS, type AppName, type SubAppName } from './ports'

/**
 * 应用通用 Vite 配置（resolve、server.cors 等）
 * 注意：strictPort=true 表示端口被占用时直接报错，避免 Vite 静默切换端口
 *       导致主应用仍按固定端口加载子应用而失效。
 */
const baseAppConfig = (
  appRoot: string,
  port: number,
  extraServer: Record<string, unknown> = {},
): UserConfig => ({
  resolve: {
    alias: {
      '@': resolve(appRoot, 'src'),
    },
  },
  server: {
    port,
    strictPort: true,
    cors: true,
    ...extraServer,
  },
})

/**
 * 主应用 Vite 配置工厂
 * @param appRoot 应用根目录（一般传 __dirname）
 */
export const createMainAppConfig = (appRoot: string) =>
  defineConfig({
    plugins: [vue()],
    ...baseAppConfig(appRoot, PORTS['main-app']),
  })

/**
 * 子应用 Vite 配置工厂
 * @param name qiankun 子应用名（与 PORTS 中的 key 一致）
 * @param appRoot 应用根目录（一般传 __dirname）
 */
export const createSubAppConfig = (name: SubAppName, appRoot: string) =>
  defineConfig({
    base: '/',
    plugins: [
      vue(),
      qiankun(name, { useDevMode: true }),
    ],
    ...baseAppConfig(appRoot, PORTS[name], {
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  })

export type { AppName, SubAppName }

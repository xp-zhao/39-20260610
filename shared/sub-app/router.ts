import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router'
import { qiankunWindow } from 'vite-plugin-qiankun/dist/helper'

/**
 * 创建子应用路由：自动根据 qiankun 环境切换 base
 * @param routes 业务路由
 * @param qiankunBase 在 qiankun 环境下使用的 base，例如 "/app1/"
 */
export const createSubAppRouter = (routes: RouteRecordRaw[], qiankunBase: string) => {
  const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? qiankunBase : '/'
  return createRouter({
    history: createWebHistory(base),
    routes,
  })
}

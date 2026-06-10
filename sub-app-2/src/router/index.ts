import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { qiankunWindow } from 'vite-plugin-qiankun/dist/helper'
import { getSubAppConfig } from 'shared'
import Home from '../views/Home.vue'

const { activeRule } = getSubAppConfig('sub-app-2')

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/About.vue')
  }
]

const base = qiankunWindow.__POWERED_BY_QIANKUN__ ? `${activeRule}/` : '/'

const router = createRouter({
  history: createWebHistory(base),
  routes
})

export default router

import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { defineComponent, h } from 'vue'
import { appRegistry } from 'shared'
import Home from '../views/Home.vue'

const EmptyComponent = defineComponent({
  render() {
    return h('div')
  }
})

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  ...appRegistry.subApps.map(({ name, activeRule }) => ({
    path: `${activeRule}/:pathMatch(.*)*`,
    name,
    component: EmptyComponent
  }))
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

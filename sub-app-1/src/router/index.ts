import { createSubAppRouter } from '../../../shared/sub-app/router'
import type { RouteRecordRaw } from 'vue-router'
import Home from '../views/Home.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Home', component: Home },
  { path: '/about', name: 'About', component: () => import('../views/About.vue') },
]

export default createSubAppRouter(routes, '/app1/')

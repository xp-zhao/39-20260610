import { bootstrapSubApp } from '../../shared/sub-app/bootstrap'
import App from './App.vue'
import router from './router'
import { initGlobalState } from './store/globalState'
import './style.css'

bootstrapSubApp({
  App,
  router,
  initGlobalState,
  logTag: '[子应用2]',
})

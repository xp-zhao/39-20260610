import { createSubAppBootstrap } from 'shared'
import App from './App.vue'
import router from './router'
import { initGlobalState } from './store/globalState'
import './style.css'

createSubAppBootstrap({
  name: '子应用3',
  AppComponent: App,
  router,
  onMount: initGlobalState
})

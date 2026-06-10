import qiankun from 'vite-plugin-qiankun'
import { createViteConfig } from '../config/vite.config.base'

export default createViteConfig({
  appName: 'sub-app-3',
  plugins: [
    qiankun('sub-app-3', { useDevMode: true })
  ]
})

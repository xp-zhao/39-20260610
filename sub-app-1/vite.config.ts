import qiankun from 'vite-plugin-qiankun'
import { createViteConfig } from '../config/vite.config.base'

export default createViteConfig({
  appName: 'sub-app-1',
  plugins: [
    qiankun('sub-app-1', { useDevMode: true })
  ]
})

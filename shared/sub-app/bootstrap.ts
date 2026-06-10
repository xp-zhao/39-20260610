import { createApp, type App as VueApp, type Component } from 'vue'
import {
  renderWithQiankun,
  qiankunWindow,
  type QiankunProps,
} from 'vite-plugin-qiankun/dist/helper'
import type { Router } from 'vue-router'

export interface BootstrapOptions {
  /** 应用根组件 */
  App: Component
  /** 应用路由 */
  router: Router
  /** 初始化全局状态（mount 时调用） */
  initGlobalState: (props: QiankunProps) => void
  /** 日志前缀，例如 "[子应用1]" */
  logTag: string
}

/**
 * 子应用通用启动器：自动判断 qiankun 环境并接入生命周期
 */
export const bootstrapSubApp = ({ App, router, initGlobalState, logTag }: BootstrapOptions) => {
  let instance: VueApp | null = null

  const render = (props: QiankunProps = {}) => {
    const { container } = props
    const appElement = container
      ? container.querySelector('#app')
      : document.getElementById('app')

    instance = createApp(App)
    instance.use(router)
    instance.mount(appElement as Element)
  }

  if (qiankunWindow.__POWERED_BY_QIANKUN__) {
    renderWithQiankun({
      bootstrap() {
        console.log(`${logTag} bootstrap`)
      },
      mount(props) {
        console.log(`${logTag} mount`, props)
        initGlobalState(props)
        render(props)
      },
      unmount() {
        console.log(`${logTag} unmount`)
        if (instance) {
          instance.unmount()
          instance = null
        }
      },
      update(props) {
        console.log(`${logTag} update`, props)
      },
    })
  } else {
    render()
  }
}

import { createApp, App as VueApp } from 'vue'
import {
  renderWithQiankun,
  qiankunWindow,
  QiankunProps
} from 'vite-plugin-qiankun/dist/helper'
import type { Router } from 'vue-router'
import type { Component } from 'vue'

interface SubAppOptions {
  name: string
  AppComponent: Component
  router: Router
  onMount?: (props: QiankunProps) => void
}

export function createSubAppBootstrap(options: SubAppOptions) {
  const { name, AppComponent, router, onMount } = options
  let instance: VueApp | null = null

  const render = (props: QiankunProps = {}) => {
    const { container } = props
    const appElement = container
      ? container.querySelector('#app')
      : document.getElementById('app')

    instance = createApp(AppComponent)
    instance.use(router)
    instance.mount(appElement as Element)
  }

  if (qiankunWindow.__POWERED_BY_QIANKUN__) {
    renderWithQiankun({
      bootstrap() {
        console.log(`[${name}] bootstrap`)
      },
      mount(props) {
        console.log(`[${name}] mount`, props)
        onMount?.(props)
        render(props)
      },
      unmount() {
        console.log(`[${name}] unmount`)
        if (instance) {
          instance.unmount()
          instance = null
        }
      },
      update(props) {
        console.log(`[${name}] update`, props)
      }
    })
  } else {
    render()
  }
}

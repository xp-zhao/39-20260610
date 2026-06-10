import { reactive } from 'vue'
import type { QiankunProps } from 'vite-plugin-qiankun/dist/helper'

export interface GlobalState {
  user: {
    name: string
    role: string
  } | null
  theme: 'light' | 'dark'
  count: number
}

export function createSubAppGlobalState(appName: string) {
  const state = reactive<GlobalState>({
    user: null,
    theme: 'light',
    count: 0
  })

  let qiankunProps: QiankunProps | null = null

  const initGlobalState = (props: QiankunProps) => {
    qiankunProps = props
    props.onGlobalStateChange?.((newState: Record<string, unknown>) => {
      console.log(`[${appName}] 全局状态变化:`, newState)
      Object.assign(state, newState)
    }, true)
  }

  const setGlobalState = (newState: Partial<GlobalState>) => {
    if (qiankunProps?.setGlobalState) {
      qiankunProps.setGlobalState(newState)
    } else {
      Object.assign(state, newState)
    }
  }

  const incrementCount = () => {
    setGlobalState({ count: state.count + 1 })
  }

  return {
    state,
    initGlobalState,
    setGlobalState,
    incrementCount
  }
}

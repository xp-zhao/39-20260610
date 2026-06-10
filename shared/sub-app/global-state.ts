import { reactive } from 'vue'
import type { QiankunProps } from 'vite-plugin-qiankun/dist/helper'

// 子应用共享的全局状态类型
export interface GlobalState {
  user: {
    name: string
    role: string
  } | null
  theme: 'light' | 'dark'
  count: number
}

/**
 * 创建子应用的全局状态管理（用于 qiankun 通信）
 * @param logTag 日志前缀，例如 "[子应用1]"
 */
export const createGlobalState = (logTag: string) => {
  const state = reactive<GlobalState>({
    user: null,
    theme: 'light',
    count: 0,
  })

  let qiankunProps: QiankunProps | null = null

  const initGlobalState = (props: QiankunProps) => {
    qiankunProps = props
    props.onGlobalStateChange?.((newState) => {
      console.log(`${logTag} 全局状态变化:`, newState)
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

  return { state, initGlobalState, setGlobalState, incrementCount }
}

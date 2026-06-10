import { reactive } from 'vue'
import type { QiankunProps } from 'vite-plugin-qiankun/dist/helper'
import type { GlobalState } from '@shared/utils'
import { INITIAL_GLOBAL_STATE } from '@shared/utils'

export const state = reactive<GlobalState>({ ...INITIAL_GLOBAL_STATE })

// 保存 qiankun props
let qiankunProps: QiankunProps | null = null

// 初始化全局状态（在 mount 时调用）
export const initGlobalState = (props: QiankunProps) => {
  qiankunProps = props

  // 监听全局状态变化
  props.onGlobalStateChange?.((newState) => {
    console.log('[子应用2] 全局状态变化:', newState)
    Object.assign(state, newState)
  }, true)
}

// 设置全局状态
export const setGlobalState = (newState: Partial<GlobalState>) => {
  if (qiankunProps?.setGlobalState) {
    qiankunProps.setGlobalState(newState)
  } else {
    // 独立运行时直接修改本地状态
    Object.assign(state, newState)
  }
}

// 增加计数
export const incrementCount = () => {
  setGlobalState({ count: state.count + 1 })
}

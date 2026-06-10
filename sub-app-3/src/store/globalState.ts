import { createGlobalState } from '../../../shared/sub-app/global-state'

const store = createGlobalState('[子应用3]')

export const { state, initGlobalState, setGlobalState, incrementCount } = store
export type { GlobalState } from '../../../shared/sub-app/global-state'

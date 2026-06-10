import { createSubAppGlobalState } from 'shared'

const { state, initGlobalState, setGlobalState, incrementCount } = createSubAppGlobalState('子应用1')

export { state, initGlobalState, setGlobalState, incrementCount }

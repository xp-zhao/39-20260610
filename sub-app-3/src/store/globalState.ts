import { createSubAppGlobalState } from 'shared'

const { state, initGlobalState, setGlobalState, incrementCount } = createSubAppGlobalState('子应用3')

export { state, initGlobalState, setGlobalState, incrementCount }

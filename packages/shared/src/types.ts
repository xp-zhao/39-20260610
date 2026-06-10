export interface UserInfo {
  name: string
  role: string
}

export interface GlobalState {
  user: UserInfo | null
  theme: 'light' | 'dark'
  count: number
}

export type PartialGlobalState = Partial<GlobalState>

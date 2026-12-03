import { createContext } from 'react'
import type { LhIndexBarContextValue } from './types'

/** 父级向 Group 下发的上下文（对齐 plus 的 LH_INDEX_BAR_ACTIVE_KEY 注入） */
export const LhIndexBarContext = createContext<LhIndexBarContextValue | null>(null)

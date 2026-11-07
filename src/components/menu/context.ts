import { createContext } from 'react'
import type { LhMenuContextValue } from './types'

/** 父级向 Item / SubMenu / Group 下发的上下文（对齐 plus 的 LH_MENU_KEY 注入） */
export const LhMenuContext = createContext<LhMenuContextValue | null>(null)

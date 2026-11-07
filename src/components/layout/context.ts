import { createContext } from 'react'
import type { LhLayoutContextValue } from './types'

/** Layout 上下文：Aside 登记后父级切换为垂直布局（命名对齐 steps / breadcrumb 等家族组件） */
export const LhLayoutContext = createContext<LhLayoutContextValue | null>(null)

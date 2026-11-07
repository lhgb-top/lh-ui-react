import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Layout 上下文（对应 plus 的 LhLayoutContext）
 *
 * Aside 挂载时向最近父级 LhLayout 登记，父级据此自动切换为垂直布局；
 * 卸载时注销（与 plus 的 onMounted / onUnmounted 语义一致）。
 */
export interface LhLayoutContextValue {
  registerAside: () => void
  unregisterAside: () => void
}

/**
 * Layout Props（与 lh-ui-plus 的 LhLayoutProps 同名同义同构）
 */
export interface LhLayoutProps {
  /** 子节点 */
  children?: ReactNode
  /** 排列方向（含 Aside 时自动为 vertical） */
  direction?: 'horizontal' | 'vertical'
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** Header / Main / Footer 共用 props（与 plus 的 LhLayoutSectionProps 同构） */
export interface LhLayoutSectionProps {
  /** 子节点 */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** Aside Props（与 plus 的 LhLayoutAsideProps 同构） */
export interface LhLayoutAsideProps extends LhLayoutSectionProps {
  /** 侧栏宽度 */
  width?: number | string
  /** 无障碍名称（landmark 命名） */
  ariaLabel?: string
}

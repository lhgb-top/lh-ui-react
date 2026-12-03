import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * IndexBar Props（与 plus 的 LhIndexBarProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 #item 具名插槽映射为 itemSlot 渲染函数 prop。
 * scroll-spy 与触摸换算全部消费 @lh-ui/share/core/index-bar 纯函数。
 */
export interface LhIndexBarProps {
  /** 索引项数组（未传默认 A-Z 26 项；空数组渲染无侧栏） */
  indexList?: string[]
  /** 锚点分组头吸顶 */
  sticky?: boolean
  /** 吸顶偏移 px（导航栏占位用） */
  stickyOffsetTop?: number
  /** 激活索引高亮色（未传取 indexBar.highlightColor 令牌） */
  highlightColor?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 分组内容（LhIndexBarGroup / LhIndexBarItem 对） */
  children?: ReactNode
  /** 自定义索引项渲染（plus #item 插槽） */
  itemSlot?: (index: string) => ReactNode
  /** 点击 / 触摸侧栏索引项 */
  onSelect?: (index: string) => void
}

/** IndexBarGroup Props（锚点分组，与侧栏 indexList 项对齐） */
export interface LhIndexBarGroupProps {
  /** 分组索引键（如 A） */
  index: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 分组内容（LhIndexBarItem 对） */
  children?: ReactNode
}

/** IndexBarItem Props（分组内普通条目） */
export interface LhIndexBarItemProps {
  /** 禁用（降低对比度） */
  disabled?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 条目内容 */
  children?: ReactNode
}

/** 父级向 Group 下发的上下文（对齐 plus 的 provide/inject） */
export interface LhIndexBarContextValue {
  /** 激活索引（空串表示无激活） */
  active: string
  /** 激活高亮色（空串表示取令牌） */
  highlightColor: string
}

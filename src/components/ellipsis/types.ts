import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhEllipsisPosition } from '@lh-ui/share/core/ellipsis'

/**
 * Ellipsis Props（与 plus 的 LhEllipsisProps 同名同义同构）
 *
 * React 无插槽概念：无子节点，纯内容组件。
 */
export interface LhEllipsisProps {
  /** 文本内容 */
  content?: string
  /** 折叠态展示行数（≥1，默认 1） */
  rows?: number
  /** 是否可展开（渲染 action） */
  expandable?: boolean
  /** 展开态（受控；不传则非受控自管） */
  expanded?: boolean
  /** action 文案（未传走 i18n ellipsis.expand / collapse） */
  actionText?: string
  /** 省略位置；middle 仅单行（走 JS 截断） */
  position?: LhEllipsisPosition
  /** 无障碍名称（未传取内容摘要口径） */
  ellipsisLabel?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 展开态变化（action 点击，含受控回写） */
  onExpandedChange?: (expanded: boolean) => void
  /** action 被点击时触发（与 onExpandedChange 同时） */
  onClickAction?: () => void
}

/** 组件需要的孩子形态（纯文本组件无 children） */
export type LhEllipsisChildren = ReactNode

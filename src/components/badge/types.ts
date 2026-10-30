import type { ReactNode } from 'react'
import type { LhSxProps, LhComponentSize } from '@lh-ui/share/core/shared'
import type { LhBadgeType } from '@lh-ui/share/core/badge'

/**
 * Badge Props（与 lh-ui-plus 的 LhBadgeProps 同名同义同构）
 *
 * Badge 是包裹子元素的数量徽标：value 超过 max 显示 `max+`，
 * isDot 只渲染红点，content 完全自定义内容。
 */
export interface LhBadgeProps {
  /** 被包裹的子元素（徽标悬浮在其右上角） */
  children?: ReactNode
  /** 徽标类型（颜色） */
  type?: LhBadgeType
  /** 显示值；数字超过 max 显示 `max+`，非数字字符串原样显示 */
  value?: string | number
  /** 尺寸 */
  size?: LhComponentSize
  /** value 为数字时的最大封顶值 */
  max?: number
  /** 只渲染圆点（不显示内容） */
  isDot?: boolean
  /** 是否隐藏徽标 */
  hidden?: boolean
  /** 徽标偏移量 [x, y]（相对默认位置的像素位移） */
  offset?: [number, number]
  /** value 为 0 时是否仍显示 */
  showZero?: boolean
  /** 自定义徽标内容（优先级高于 value） */
  content?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhBadgeType, LhComponentSize }

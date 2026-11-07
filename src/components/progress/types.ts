import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhProgressStatus, LhProgressType } from '@lh-ui/share/core/progress'

/**
 * Progress Props（与 lh-ui-plus 的 LhProgressProps 同名同义同构）
 *
 * Progress 用于展示任务或容量的完成进度，支持线形与圆形两种形态。
 * React 无插槽概念：plus 的 #text 作用域插槽（作用域为 { percentage }）与
 * format prop 合并为一个 format 渲染函数——接收钳制后的百分比，返回 ReactNode。
 */
export interface LhProgressProps {
  /** 进度百分比 0-100（超出会自动钳制） */
  percentage: number
  /** 形态：线形或圆形 */
  type?: LhProgressType
  /** 状态，normal 时达到 100 自动转为 success */
  status?: LhProgressStatus
  /** 进度条颜色：字符串或按百分比返回颜色的函数 */
  color?: string | ((percentage: number) => string)
  /** 线条宽度 px（line 为高度，circle 为描边宽度） */
  strokeWidth?: number
  /** 圆形模式画布宽度 px */
  width?: number
  /** 是否展示文字 */
  showText?: boolean
  /** 自定义文字内容（接收钳制后的百分比，返回 ReactNode） */
  format?: (percentage: number) => ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhProgressStatus, LhProgressType }

import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type {
  LhCircleProgressFormatter,
  LhCircleProgressLinecap,
} from '@lh-ui/share/core/circle-progress'

/**
 * CircleProgress Props（与 plus 的 LhCircleProgressProps 同名同义同构）
 *
 * React 无插槽概念：plus 的默认插槽文案在本端对位为 `children`
 * （传入时覆盖默认百分比文案，对齐 default slot 语义）。
 */
export interface LhCircleProgressProps {
  /** 进度百分比 0-100（超出自动钳制，默认 0） */
  modelValue?: number
  /** 环尺寸 px（直径，默认 120） */
  size?: number
  /** 描边宽度 px（默认 6） */
  strokeWidth?: number
  /** 进度色：单色字符串或渐变色数组（数组长度 ≥2 时渲染渐变） */
  color?: string | string[]
  /** 轨道色（未传走 lh-circle-track-color 令牌） */
  trackColor?: string
  /** 顺时针（默认 true；false 时 svg 追加 scaleX(-1) 翻转） */
  clockwise?: boolean
  /** 起始角度（度，0 = 12 点钟方向，顺时针为正） */
  startAngle?: number
  /** 展示默认百分比文案（默认 true） */
  showText?: boolean
  /** 文案格式化（默认取整百分号；接收钳制后的百分比） */
  format?: LhCircleProgressFormatter
  /** 描边端点形状（默认 round） */
  linecap?: LhCircleProgressLinecap
  /** 无障碍可达名称（未传不输出 aria-label） */
  label?: string
  /** 覆盖默认文案（对齐 plus 默认插槽语义） */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

export type { LhCircleProgressFormatter, LhCircleProgressLinecap }

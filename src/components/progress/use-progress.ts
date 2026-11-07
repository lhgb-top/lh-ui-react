/**
 * Progress 胶水层：share/core/progress 纯函数组合
 *
 * 对应 plus 的 packages/components/progress/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：百分比钳制到 [0, 100]；normal 达 100 自动 success；
 * color 优先（字符串或函数），否则按状态取主题 token；圆形周长按 viewBox 100x100 等比换算。
 */
import { useMemo } from 'react'
import {
  clampPercent,
  resolveStatus,
  getProgressClassNames,
  getCircleCircumference,
  getProgressColor,
  formatPercentText,
  getProgressAria,
} from '@lh-ui/share/core/progress'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhProgressProps } from './types'

export function useLhProgress(props: LhProgressProps) {
  const {
    percentage = 0,
    type = 'line',
    status: statusProp = 'normal',
    color,
    strokeWidth = 6,
    width = 126,
    showText = true,
    format,
  } = props

  /** 钳制后的百分比（aria-valuenow 与可见文字共用同一口径） */
  const clamped = useMemo(() => clampPercent(percentage), [percentage])

  /** 状态：normal 时达到 100 自动转为 success */
  const status = useMemo(() => resolveStatus(clamped, statusProp), [clamped, statusProp])

  /** 进度条颜色：color 优先，否则按状态取主题 token */
  const trackColor = useMemo(() => getProgressColor(status, color, clamped), [status, color, clamped])

  /** 可见文字：format 优先，否则百分比取整 */
  const text = useMemo(() => (format ? format(clamped) : formatPercentText(clamped)), [format, clamped])

  /** aria-valuetext 只接受字符串：format 返回字符串时直接用，否则回退百分比取整文案 */
  const ariaValueText = useMemo(() => {
    if (!format) return formatPercentText(clamped)
    const formatted = format(clamped)
    return typeof formatted === 'string' ? formatted : formatPercentText(clamped)
  }, [format, clamped])

  const progressClasses = useMemo(
    () => getProgressClassNames({ type, status, showText, strokeWidth, width }),
    [type, status, showText, strokeWidth, width],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 根元素无障碍属性包：role="progressbar" + 值域语义（core 返回宽泛类型，断言收紧供 JSX 使用） */
  const ariaAttrs = getProgressAria({ percentage: clamped }) as {
    role: string
    'aria-valuenow': number
    'aria-valuemin': number
    'aria-valuemax': number
  }

  /** 线形进度条内层样式：宽度百分比 + 颜色 */
  const barStyle = useMemo(
    () => ({ width: `${clamped}%`, backgroundColor: trackColor }),
    [clamped, trackColor],
  )

  /** SVG viewBox 为 100x100，描边宽度按画布等比缩放 */
  const relativeStroke = useMemo(
    () => Number(((strokeWidth / width) * 100).toFixed(2)),
    [strokeWidth, width],
  )

  const circleRadius = useMemo(() => 50 - relativeStroke / 2, [relativeStroke])

  const dasharray = useMemo(() => {
    const circumference = getCircleCircumference(100, relativeStroke)
    return `${(clamped / 100) * circumference} ${circumference}`
  }, [clamped, relativeStroke])

  return {
    /** 解析后的props默认值（渲染层不再重复默认值处理） */
    type,
    strokeWidth,
    width,
    showText,
    /** 类名与样式 */
    progressClasses,
    sxStyle,
    barStyle,
    /** 无障碍 */
    ariaAttrs,
    ariaValueText,
    /** 圆形参数 */
    circleRadius,
    relativeStroke,
    dasharray,
    trackColor,
    /** 文字 */
    text,
  }
}

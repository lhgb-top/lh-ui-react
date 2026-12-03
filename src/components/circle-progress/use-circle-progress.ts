/**
 * CircleProgress 胶水层：share/core/circle-progress 纯函数组合
 *
 * 对应 plus 的 packages/components/circle-progress/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】纯受控、无状态，全部派生值走 useMemo 稳定返回；
 * 渐变 id 走 React.useId()（SSR / StrictMode 下稳定且唯一，组件实例间不冲突）。
 */
import { useId, useMemo } from 'react'
import {
  formatCircleText,
  getCircleCenter,
  getCircleCircumference,
  getCircleDashArray,
  getCircleProgressAria,
  getCircleProgressClassNames,
  getCircleRadius,
  getCircleRotation,
  resolveCircleColors,
  resolveCircleProgressProps,
  LH_CIRCLE_PROGRESS_DEFAULTS,
} from '@lh-ui/share/core/circle-progress'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhCircleProgressProps } from './types'

export function useLhCircleProgress(props: LhCircleProgressProps) {
  const {
    modelValue,
    size,
    strokeWidth,
    color,
    trackColor,
    clockwise,
    startAngle,
    showText,
    format,
    linecap,
  } = props

  /** 契约归一：默认值 + 百分比钳制 */
  const resolved = useMemo(
    () =>
      resolveCircleProgressProps({
        modelValue,
        size,
        strokeWidth,
        clockwise,
        startAngle,
        showText,
      }),
    [modelValue, size, strokeWidth, clockwise, startAngle, showText],
  )

  const radius = useMemo(
    () => getCircleRadius(resolved.size, resolved.strokeWidth),
    [resolved.size, resolved.strokeWidth],
  )

  const center = useMemo(() => getCircleCenter(resolved.size), [resolved.size])

  const dashArray = useMemo(
    () =>
      getCircleDashArray(
        getCircleCircumference(resolved.size, resolved.strokeWidth),
        resolved.percent,
      ),
    [resolved.size, resolved.strokeWidth, resolved.percent],
  )

  /**
   * svg 内联 transform：rotate 把起笔角从 SVG 默认的 3 点钟换到 startAngle；
   * clockwise=false 时追加 scaleX(-1) 做整体水平翻转（圆心在画布正中，翻转不位移）。
   */
  const svgTransform = useMemo(() => {
    const rotation = getCircleRotation(resolved.startAngle)
    return resolved.clockwise ? `rotate(${rotation}deg)` : `rotate(${rotation}deg) scaleX(-1)`
  }, [resolved.startAngle, resolved.clockwise])

  /** 颜色归一：数组 ≥2 为渐变，单色/未传走纯色 */
  const resolvedColor = useMemo(() => resolveCircleColors(color), [color])

  /** StrictMode 安全的唯一渐变 id（useId 在 SSR / 双渲染下都稳定） */
  const gradientId = `lh-circle-progress-${useId()}`

  /** 弧描边：渐变走 url(#id) 引用，单色直传，未传交由样式表令牌兜底 */
  const arcStroke = useMemo(() => {
    if (resolvedColor.isGradient) return `url(#${gradientId})`
    return resolvedColor.solid || undefined
  }, [resolvedColor, gradientId])

  const rootClasses = useMemo(
    () => getCircleProgressClassNames({ showText: resolved.showText }).join(' '),
    [resolved.showText],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const text = useMemo(
    () => formatCircleText(resolved.percent, format),
    [resolved.percent, format],
  )

  /** 根元素无障碍属性包：role=progressbar + 值域（core 返回宽泛类型，断言收紧供 JSX 使用） */
  const ariaAttrs = useMemo(
    () =>
      getCircleProgressAria({ percentage: modelValue ?? 0, label: props.label }) as {
        role: string
        'aria-valuenow': number
        'aria-valuemin': number
        'aria-valuemax': number
        'aria-label'?: string
      },
    [modelValue, props.label],
  )

  /** aria-valuetext 只接受字符串：format 返回值直接用，未传回退默认取整百分号文案 */
  const ariaValueText = useMemo(() => text, [text])

  return {
    /** 解析后的几何与视图参数 */
    size: resolved.size,
    strokeWidth: resolved.strokeWidth,
    linecap: linecap ?? LH_CIRCLE_PROGRESS_DEFAULTS.linecap,
    radius,
    center,
    dashArray,
    svgTransform,
    /** 颜色 */
    isGradient: resolvedColor.isGradient,
    colors: resolvedColor.colors,
    gradientId,
    arcStroke,
    trackColor,
    /** 文案 */
    showText: resolved.showText,
    text,
    /** 类名与样式 */
    rootClasses,
    sxStyle,
    /** 无障碍 */
    ariaAttrs,
    ariaValueText,
  }
}

/**
 * Badge 胶水层：share/core/badge 纯函数组合
 *
 * 对应 plus 的 packages/components/badge/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：hidden 隐藏；isDot 必显；value 空/0（未开 showZero）不显；
 * content 优先于 value；数字超 max 显示 `max+`。
 */
import { useMemo } from 'react'
import { getBadgeClassNames } from '@lh-ui/share/core/badge'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhBadgeProps } from './types'

export function useLhBadge(props: LhBadgeProps) {
  const { type = 'danger', value, size = 'medium', max = 99, isDot = false, hidden = false, offset, showZero = false, content } = props

  /** 是否渲染徽标元素 */
  const shouldShow = useMemo(() => {
    if (hidden) return false
    if (isDot) return true
    if (value === undefined || value === '') return false
    if (value === 0) return showZero
    return true
  }, [hidden, isDot, value, showZero])

  /** 徽标显示文本 */
  const displayValue = useMemo(() => {
    if (content) return content
    if (value === undefined || value === '') return ''
    const num = Number(value)
    if (Number.isNaN(num)) return String(value)
    return num > max ? `${max}+` : String(num)
  }, [content, value, max])

  /**
   * 修饰类挂在根元素上，样式通过 `.lh-badge--x .lh-badge__content` 生效，
   * 因此数量元素固定使用 lh-badge__content，不能复用这些修饰类（与 plus 一致）。
   */
  const badgeClasses = useMemo(
    () =>
      getBadgeClassNames({
        type,
        size,
        isHidden: !shouldShow,
        isDot,
        isZero: value === 0,
      }).filter((name) => name !== 'lh-badge'),
    [type, size, shouldShow, isDot, value],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** offset：相对默认位置的像素位移，作用于徽标元素 */
  const badgeStyle = useMemo(() => {
    if (!offset) return undefined
    return { marginLeft: `${-offset[0]}px`, marginTop: `${-offset[1]}px` }
  }, [offset])

  return {
    badgeClasses,
    sxStyle,
    shouldShow,
    displayValue,
    badgeStyle,
  }
}

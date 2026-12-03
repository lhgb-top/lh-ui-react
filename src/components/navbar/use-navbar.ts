/**
 * Navbar 胶水层：share/core/navbar 纯函数组合
 *
 * 对应各端 navbar 组件的视图模型部分（存在性判定、类名、无障碍）。
 * 【StrictMode 纪律】纯计算、无状态、无副作用：props 加工全部走
 * useMemo，render 纯函数。
 */
import { useMemo } from 'react'
import {
  getNavbarAria,
  getNavbarClassNames,
  hasNavbarLeft,
  hasNavbarRight,
  resolveNavbarProps,
} from '@lh-ui/share/core/navbar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhNavbarProps } from './types'

export function useLhNavbar(props: LhNavbarProps) {
  const {
    title,
    leftText,
    leftIcon,
    rightText,
    rightIcon,
    bordered,
    fixed,
    placeholder,
    renderLeft,
    renderRight,
    label,
    sx,
  } = props

  const resolved = useMemo(
    () =>
      resolveNavbarProps({
        title,
        leftText,
        leftIcon,
        rightText,
        rightIcon,
        bordered,
        fixed,
        placeholder,
      }),
    [title, leftText, leftIcon, rightText, rightIcon, bordered, fixed, placeholder],
  )

  /** 左侧是否渲染：自定义 render 或 文字/图标任一 */
  const showLeft = useMemo(
    () => renderLeft !== undefined || hasNavbarLeft({ leftText, leftIcon }),
    [renderLeft, leftText, leftIcon],
  )

  /** 右侧是否渲染 */
  const showRight = useMemo(
    () => renderRight !== undefined || hasNavbarRight({ rightText, rightIcon }),
    [renderRight, rightText, rightIcon],
  )

  const rootClasses = useMemo(
    () => getNavbarClassNames({ fixed: resolved.fixed, bordered: resolved.bordered }).join(' '),
    [resolved.fixed, resolved.bordered],
  )

  /** fixed 且 placeholder 时输出占位节点（高度由 share 样式的 44px 令牌承载） */
  const showPlaceholder = useMemo(
    () => resolved.fixed && resolved.placeholder,
    [resolved.fixed, resolved.placeholder],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const ariaLabel = useMemo(() => getNavbarAria(label), [label])

  return {
    resolved,
    showLeft,
    showRight,
    showPlaceholder,
    rootClasses,
    sxStyle,
    ariaLabel,
  }
}

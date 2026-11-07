/**
 * Link 胶水层：share/core/link 纯函数组合
 *
 * 纯展示组件：类名与 aria 全部来自 core，胶水层只做 props 归一与
 * 禁用语义的拦截（禁用时 href 失效、点击吞掉）。
 */
import { useMemo } from 'react'
import { getLinkAria, getLinkClassNames } from '@lh-ui/share/core/link'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { MouseEvent } from 'react'
import type { LhLinkProps } from './types'

export function useLhLink(props: LhLinkProps) {
  const { type, underline = 'hover', disabled = false, onClick } = props

  const linkClasses = useMemo(
    () => getLinkClassNames({ type, underline, disabled }),
    [type, underline, disabled],
  )

  const linkAria = useMemo(() => getLinkAria({ disabled }), [disabled])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      // 禁用时连原生导航一并拦掉（a 无 href 本不跳转，兜底防御外部强传 href）
      e.preventDefault()
      return
    }
    onClick?.(e)
  }

  return {
    linkClasses,
    linkAria,
    sxStyle,
    /** 禁用时强制不传 href：渲染为无导航能力的 a，样式仍保持链接形态 */
    resolvedHref: disabled ? undefined : props.href,
    handleClick,
  }
}

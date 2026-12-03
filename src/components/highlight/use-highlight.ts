/**
 * Highlight 胶水层：share/core/highlight 纯函数组合
 *
 * 对应 plus 的 packages/components/highlight/src/index.vue 的 <script setup>。
 * 【StrictMode 纪律】纯视图化组件无状态，所有派生值走 useMemo 稳定返回；
 * highlightStyle 为内联样式字符串，经 RefCallback 写 cssText（React 18/19
 * 的 style prop 只吃对象，字符串口径与 MP 端对齐故走 ref 写入）。
 */
import { useMemo, type RefCallback } from 'react'
import {
  countHighlightHits,
  getHighlightAria,
  getHighlightClassNames,
  resolveHighlightProps,
  splitByKeywords,
} from '@lh-ui/share/core/highlight'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhHighlightProps } from './types'

export function useLhHighlight(props: LhHighlightProps) {
  const {
    content,
    keywords,
    caseSensitive,
    highlightClass,
    highlightStyle,
    maxLength,
    highlightLabel,
  } = props

  const resolved = useMemo(
    () => resolveHighlightProps({ content, keywords, caseSensitive, maxLength }),
    [content, keywords, caseSensitive, maxLength],
  )

  const segments = useMemo(
    () =>
      splitByKeywords(resolved.content, resolved.keywords, {
        caseSensitive: resolved.caseSensitive,
        maxLength: resolved.maxLength,
      }),
    [resolved],
  )

  const hasHits = useMemo(() => countHighlightHits(segments) > 0, [segments])

  const rootClasses = useMemo(
    () => getHighlightClassNames({ hasHits }).join(' '),
    [hasHits],
  )

  const markClass = useMemo(
    () => ['lh-highlight__mark', highlightClass].filter(Boolean).join(' '),
    [highlightClass],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const ariaLabel = useMemo(
    () => getHighlightAria(highlightLabel, content),
    [highlightLabel, content],
  )

  /** 命中 mark 的 ref 回调：highlightStyle 字符串写 cssText（无值时不挂 ref） */
  const markRef = useMemo<RefCallback<HTMLElement> | undefined>(
    () =>
      highlightStyle
        ? (el) => {
            if (el) el.style.cssText = highlightStyle
          }
        : undefined,
    [highlightStyle],
  )

  return {
    segments,
    hasHits,
    rootClasses,
    markClass,
    sxStyle,
    ariaLabel,
    markRef,
  }
}

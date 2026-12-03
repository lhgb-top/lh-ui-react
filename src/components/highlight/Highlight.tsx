/**
 * Highlight 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 highlight/src/index.vue 一一对应：
 * span.lh-highlight > 普通文本与 mark.__mark 交替（Segment[] 视图化）。
 * renderMark 传入时命中段由其渲染（默认 mark 不再渲染该段）。
 */
import { Fragment } from 'react'
import { useLhHighlight } from './use-highlight'
import type { LhHighlightProps } from './types'

export function LhHighlight(props: LhHighlightProps) {
  const { segments, rootClasses, markClass, sxStyle, ariaLabel, markRef } =
    useLhHighlight(props)
  const { renderMark } = props

  return (
    <span className={rootClasses} style={sxStyle} aria-label={ariaLabel}>
      {segments.map((segment, i) => {
        if (!segment.hit) {
          return <Fragment key={i}>{segment.text}</Fragment>
        }
        if (renderMark) return <Fragment key={i}>{renderMark(segment)}</Fragment>
        return (
          <mark
            key={i}
            className={markClass}
            ref={markRef}
            data-keyword={segment.keyword}
            data-index={segment.index}
          >
            {segment.text}
          </mark>
        )
      })}
    </span>
  )
}

LhHighlight.displayName = 'LhHighlight'

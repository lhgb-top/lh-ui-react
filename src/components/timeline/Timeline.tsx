/**
 * Timeline 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 timeline/index.vue 一一对应：ol.lh-timeline > li.lh-timeline__item...
 * index / isLast / mode 由父组件 cloneElement 同步注入（原因见 use-timeline.ts 注释）。
 */
import { forwardRef } from 'react'
import { cloneElement } from 'react'
import { useLhTimeline } from './use-timeline'
import type { LhTimelineProps } from './types'

export const LhTimeline = forwardRef<HTMLOListElement, LhTimelineProps>((props, ref) => {
  const { items, timelineClasses, sxStyle, mode } = useLhTimeline(props)

  return (
    <ol ref={ref} className={timelineClasses.join(' ')} style={sxStyle}>
      {items.map((item, index) =>
        cloneElement(item, {
          key: item.key ?? index,
          index,
          isLast: index === items.length - 1,
          mode,
        }),
      )}
    </ol>
  )
})

LhTimeline.displayName = 'LhTimeline'

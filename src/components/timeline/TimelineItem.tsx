/**
 * TimelineItem 组件（薄渲染层）
 *
 * 渲染规则与 plus 的 timeline/item.vue 一一对应：
 * li.lh-timeline__item > dot-wrap(span.lh-timeline__dot) + body(timestamp + content)
 * 类名全走 core 纯函数；脱离 LhTimeline 单用时按「left 模式、唯一节点」渲染兜底。
 */
import { forwardRef, useMemo } from 'react'
import { getTimelineItemClassNames, getTimelineSide } from '@lh-ui/share/core/timeline'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhTimelineItemProps } from './types'

export const LhTimelineItem = forwardRef<HTMLLIElement, LhTimelineItemProps>((props, ref) => {
  const { timestamp, type, hollow, dot, children } = props

  // 脱离 LhTimeline 单用兜底：按 left 模式、视为唯一节点渲染（与 plus 一致）
  const index = props.index ?? 0
  const isLast = props.isLast ?? true
  const mode = props.mode ?? 'left'

  /** alternate 模式下按奇偶交替左右，left 模式恒在左 */
  const side = mode === 'alternate' ? getTimelineSide(index) : 'left'

  const itemClasses = useMemo(
    () => getTimelineItemClassNames({ type, hollow: !!hollow, side, isLast }),
    [type, hollow, side, isLast],
  )

  const itemStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  return (
    <li ref={ref} className={itemClasses.join(' ')} style={itemStyle}>
      <div className="lh-timeline__dot-wrap">
        <span className="lh-timeline__dot" aria-hidden="true">
          {dot}
        </span>
      </div>
      <div className="lh-timeline__body">
        {timestamp ? <span className="lh-timeline__timestamp">{timestamp}</span> : null}
        <div className="lh-timeline__content">{children}</div>
      </div>
    </li>
  )
})

LhTimelineItem.displayName = 'LhTimelineItem'

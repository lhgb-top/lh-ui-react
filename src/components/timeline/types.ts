import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTimelineMode, LhTimelineType } from '@lh-ui/share/core/timeline'

/**
 * Timeline Props（与 lh-ui-plus 的 LhTimelineProps 同名同义）
 *
 * 纵向事件流：语义 `<ol>` 列表，时间顺序即文档顺序。
 */
export interface LhTimelineProps {
  /** 条目节点（必须直接是 LhTimelineItem，不可被自定义组件包裹） */
  children?: ReactNode
  /** 布局模式（alternate 左右交替） */
  mode?: LhTimelineMode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * TimelineItem Props
 *
 * `index` / `isLast` / `mode` 由 LhTimeline 通过 cloneElement 自动注入，业务侧无需传入；
 * 未包裹在 LhTimeline 内时按「独立唯一项」渲染（与 plus 的注入兜底一致）。
 *
 * 与 plus 的插槽对应关系：#default → children、#timestamp → timestamp、
 * #dot → dot（三处均合并为 ReactNode，无同名插槽拆分）。
 */
export interface LhTimelineItemProps {
  /** 条目内容（plus 的 #default 插槽合并为 ReactNode） */
  children?: ReactNode
  /** 时间戳（plus 的 timestamp prop 与 #timestamp 插槽合并为 ReactNode） */
  timestamp?: ReactNode
  /** 节点语义类型（着色圆点） */
  type?: LhTimelineType
  /** 空心节点 */
  hollow?: boolean
  /** 自定义圆点内容（plus 的 #dot 插槽；渲染在 aria-hidden 的装饰区内） */
  dot?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 由父组件注入的索引（DOM 序，0 起） */
  index?: number
  /** 由父组件注入的是否最后一项（连接线隐藏依据） */
  isLast?: boolean
  /** 由父组件注入的布局模式 */
  mode?: LhTimelineMode
}

export type { LhTimelineMode, LhTimelineType }

/**
 * Timeline 胶水层：share/core/timeline 纯函数组合
 *
 * 对应 plus 的 packages/components/timeline/src/index.vue 的 <script setup> 部分。
 *
 * 与 plus 的差异（React 特化）：plus 的子项在 setup 阶段 push token 注册索引，
 * React render 主体禁写外部变量（AGENTS.md 红线 React-1/2），且 effect 注册会让
 * 首帧 index / isLast 错误，故改为由父组件用 cloneElement 同步注入
 * index / isLast / mode：render 纯、首帧即正确、SSR 正确。
 */
import { useMemo } from 'react'
import { Children, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { getTimelineClassNames } from '@lh-ui/share/core/timeline'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LhTimelineItem } from './TimelineItem'
import type { LhTimelineProps } from './types'

export function useLhTimeline(props: LhTimelineProps) {
  const { mode = 'left' } = props

  const items = useMemo(() => collectItems(props.children), [props.children])

  const timelineClasses = useMemo(() => getTimelineClassNames(mode), [mode])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  return { items, timelineClasses, sxStyle, mode }
}

/**
 * 收集直接子元素中的 TimelineItem（跳过文本节点、非法节点与其它组件）
 *
 * 与 plus 的 token 注册不同：React 侧要求 children 直接是 LhTimelineItem
 * （可用 `.map` 渲染，但不可被自定义组件包裹），文档注明该约束。
 */
function collectItems(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter(
    (child): child is ReactElement => isValidElement(child) && child.type === LhTimelineItem,
  )
}

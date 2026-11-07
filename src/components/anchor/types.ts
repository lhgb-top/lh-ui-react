import type { MouseEvent } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhAnchorItem } from '@lh-ui/share/core/anchor'

/**
 * Anchor Props（与 lh-ui-plus 的 LhAnchorProps 同名同义同构）
 *
 * Anchor 是页面内锚点导航 + 滚动联动高亮：items 数据驱动（支持 children 子级），
 * scroll / resize 监听测量各锚点相对视口顶部的偏移并判定激活项，点击平滑滚动
 * 走原生 scrollIntoView（prefers-reduced-motion 自动降级）。全部判定与类名
 * 计算消费 @lh-ui/share/core/anchor 纯函数。
 * React 适配：plus 的 `@change` 对应 onChange；`@click`（锚点链接点击）对应
 * onLinkClick（组件根是 nav，链接点击与整块点击语义不同，不直接复用 onClick）。
 */
export interface LhAnchorProps {
  /** 锚点数据（支持子级） */
  items: LhAnchorItem[]
  /** 滚动容器（选择器或元素，默认 window） */
  target?: string | HTMLElement
  /** 锚点区域相对滚动容器顶部的偏移（用于联动判定） */
  offset?: number
  /** 排列方向 */
  direction?: 'vertical' | 'horizontal'
  /** 平滑滚动 */
  smooth?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 当前激活锚点变化时触发（滚动联动或点击锚点） */
  onChange?: (id: string) => void
  /** 点击锚点链接时触发（先于滚动跳转抛出） */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
}

export type { LhAnchorItem, LhFlatAnchorItem } from '@lh-ui/share/core/anchor'

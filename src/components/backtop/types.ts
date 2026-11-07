import type { ReactNode, MouseEvent } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Backtop Props（与 lh-ui-plus 的 LhBackTopProps 同名同义同构）
 *
 * Backtop 是滚动超过阈值后出现的返回顶部按钮：点击回顶，平滑滚动走原生
 * scrollTo({ behavior: 'smooth' })，prefers-reduced-motion 自动降级。
 * React 适配：plus 的 #default 插槽（自定义按钮内容）合并为 children；
 * 事件改为 onXxx 回调（@click → onClick，@scrollend → onScrollend）。
 */
export interface LhBacktopProps {
  /** 滚动容器（选择器或元素，默认视口） */
  target?: string | HTMLElement
  /** 滚动多少像素后出现 */
  visibilityHeight?: number
  /** 距右侧偏移 px */
  right?: number
  /** 距底部偏移 px */
  bottom?: number
  /** 是否平滑滚动 */
  smooth?: boolean
  /** 自定义按钮内容（替代默认上箭头图标；对应 plus 的 #default 插槽） */
  children?: ReactNode
  /** 点击按钮时触发（随后执行回顶滚动） */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  /** 滚动停止时触发，携带当前滚动距离（原生 scrollend 优先，旧浏览器退回 scroll + 防抖） */
  onScrollend?: (scrollTop: number) => void
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

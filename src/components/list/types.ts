import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * List Props（与 lh-ui-plus 的 LhListProps 同名同义同构）
 *
 * React 无插槽概念：plus 的 default 插槽映射为 children，#loading / #finished /
 * #error / #empty 具名插槽映射为 *Slot ReactNode props（loading / finished / error
 * 是 boolean prop，具名插槽以 Slot 后缀避让命名冲突）。触底判定与状态机全部消费
 * @lh-ui/share/core/list 纯函数；滚动容器自动探测（最近可滚动祖先，无则 window），
 * rAF 节流一帧一查。
 */
export interface LhListProps {
  /** 加载中（使用方拉数据前置 true，完成后置 false） */
  loading?: boolean
  /** 没有更多（全部加载完毕；底部渲染「没有更多了」文案或 finishedSlot） */
  finished?: boolean
  /** 加载失败（底部渲染重试入口，点击回写 onErrorChange(false) 并重新触发 onLoad） */
  error?: boolean
  /** 触底提前量 px（距底部不足该距离即触发 load，默认 100） */
  offset?: number
  /** 挂载后立即执行一次触底检查（默认 true；首屏即满屏场景必要） */
  immediateCheck?: boolean
  /** 空态文案（finished 且无内容时渲染；不传则不渲染空态） */
  emptyText?: string
  /** 无障碍名称 */
  ariaLabel?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /** 列表内容（plus 的 default 插槽） */
  children?: ReactNode
  /** 加载中指示（plus #loading；默认渲染 Spinner） */
  loadingSlot?: ReactNode
  /** 「没有更多了」区域（plus #finished；默认走语言包 list.finished） */
  finishedSlot?: ReactNode
  /** 错误区（plus #error；默认「加载失败，点击重试」重试入口） */
  errorSlot?: ReactNode
  /** 空态（plus #empty；默认渲染 emptyText） */
  emptySlot?: ReactNode
  /** 触底（使用方拉数据后改 loading / finished） */
  onLoad?: () => void
  /** 重试点击回写（error 受控清零；对应 plus 的 update:error） */
  onErrorChange?: (value: boolean) => void
}

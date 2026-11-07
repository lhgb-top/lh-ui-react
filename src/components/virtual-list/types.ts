import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * VirtualList Props（与 lh-ui-plus 的 LhVirtualListProps 同名同义同构）
 *
 * VirtualList 是长列表虚拟滚动容器：只渲染可视窗口切片内的项（含上下 overscan 缓冲），
 * phantom 以全量高度撑出真实滚动条、window 以 translateY 平移到窗口起点。区间计算
 * 全部消费 @lh-ui/share/core/virtual-list 纯函数（定高 computeRange / 动态 findVirtualRange）。
 * React 适配：泛型 T 标注数据项类型；plus 的 #default 作用域插槽（{ item, index }）
 * 合并为 renderItem 渲染函数（与 Tree 的 renderNode / Table 列 render 同惯例）。
 */
export interface LhVirtualListProps<T = any> {
  /** 数据源 */
  data: T[]
  /** 容器高度（数字为 px） */
  height: number | string
  /** 定高模式的项高（与 itemSize 二选一；提供了 itemSize 时走动态高度） */
  itemHeight?: number
  /** 动态高度模式：由调用方返回每项高度 */
  itemSize?: (index: number) => number
  /** 项渲染函数（对应 plus 的 #default 作用域插槽 { item, index }） */
  renderItem: (item: T, index: number) => ReactNode
  /** 过扫描项数（可视窗口外上下各多渲染的行数） */
  overscan?: number
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

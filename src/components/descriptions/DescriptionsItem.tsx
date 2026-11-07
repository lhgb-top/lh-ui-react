/**
 * DescriptionsItem 组件（条目描述符）
 *
 * 与 plus 的对应关系：plus 的 Descriptions 是 `items` 数据驱动的单组件（label/value/span
 * 三元组 + per-item 作用域插槽），React 侧把每个条目特化为一个 LhDescriptionsItem
 * 子组件——label 即 plus 的 items[].label，children 即 items[].value 与作用域插槽的合并，
 * span 同名同义。
 *
 * 本组件自身不渲染任何 DOM：LhDescriptions 经 React.Children 收集子级描述符后，
 * 由父级统一渲染 dl/dt/dd 结构（行布局与跨列钳制必须由父级整行计算）。
 * 脱离 LhDescriptions 单用时不产出任何内容（返回 null）。
 */
import type { LhDescriptionsItemProps } from './types'

export function LhDescriptionsItem(_props: LhDescriptionsItemProps) {
  return null
}

LhDescriptionsItem.displayName = 'LhDescriptionsItem'

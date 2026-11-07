import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhDescriptionsItem } from '@lh-ui/share/core/descriptions'

/**
 * Descriptions Props（与 lh-ui-plus 的 LhDescriptionsProps 同名同义）
 *
 * plus 的 `items` 数组在 React 特化为 LhDescriptionsItem 子组件形态：
 * 条目经 React.Children 收集后仍走 share core 的同一套分行纯函数。
 * plus 的 `#title` 具名插槽合并为 ReactNode 类型的 `title` prop。
 */
export interface LhDescriptionsProps {
  /** 条目列表（应为 LhDescriptionsItem，可由 Fragment / 条件渲染包裹） */
  children?: ReactNode
  /** 描述列表标题（ReactNode，对齐 plus 的 #title 插槽；缺省不渲染头部） */
  title?: ReactNode
  /** 每行展示的条目列数 */
  column?: number
  /** 是否展示边框（带边框的表格布局） */
  border?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * DescriptionsItem Props（plus 的 items[] 条目 + per-item 作用域插槽的 React 合并形态）
 *
 * plus 条目的 `label` 为纯字符串（模板插值渲染，无插槽），同名同义保持 string；
 * 条目内容（plus 的 `value` 字段 + `item-*` 作用域插槽）在 React 统一为 ReactNode
 * 类型的 `children`。
 */
export interface LhDescriptionsItemProps {
  /** 条目标签（展示在 dt 中） */
  label: string
  /** 占据的列数（默认 1，超出 column 或剩余列宽会被 core 钳制） */
  span?: number
  /** 条目内容（展示在 dd 中，对齐 plus 的 items[].value 与 per-item 作用域插槽） */
  children?: ReactNode
}

/**
 * React 条目描述符：在 core 条目（label/value/span）之上叠加渲染层职责。
 * 传入 core 的 buildDescriptionRows 做分行归一化时，行结构里的 item 会原样
 * 带回本描述符，label/content 由 React 层渲染（core 布局只消费 span）。
 */
export interface LhDescriptionsCell extends LhDescriptionsItem {
  /** 条目内容（ReactNode，供 dd 渲染） */
  content?: ReactNode
}

/** 分行归一化后的行结构（buildDescriptionRows 返回结构的 React 描述符形态） */
export interface LhDescriptionsRow {
  cells: { item: LhDescriptionsCell; span: number }[]
  filler: number
}

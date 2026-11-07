import type { ReactNode } from 'react'
import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhCollapseKey } from '@lh-ui/share/core/collapse'

/**
 * Collapse Props（与 lh-ui-plus 的 LhCollapseProps 同名同义）
 *
 * plus 的 `modelValue` 受控 v-model 映射为 React 惯例的 `value` / `defaultValue` /
 * `onChange` 三件套：传 `value` 即受控，传 `defaultValue` 走非受控内部态。
 */
export interface LhCollapseProps {
  /** 子节点（应直接是 LhCollapseItem，面板展开态经 Context 下发，不要求直接子级） */
  children?: ReactNode
  /** 当前展开的面板（受控；手风琴下习惯传单值，常规模式传数组） */
  value?: LhCollapseKey | LhCollapseKey[]
  /** 当前展开的面板（非受控默认值） */
  defaultValue?: LhCollapseKey | LhCollapseKey[]
  /** 手风琴模式：同时只展开一个 */
  accordion?: boolean
  /** sx 快速布局属性 */
  sx?: LhSxProps
  /**
   * 展开面板变化时触发。
   * 常规模式回调整组键数组；手风琴模式回调单值（全部收起时为 undefined）——
   * 与 plus 的 `change` 事件语义一致。
   */
  onChange?: (value: LhCollapseKey | LhCollapseKey[]) => void
}

/**
 * CollapseItem Props（与 lh-ui-plus 的 LhCollapseItemProps 同名同义）
 *
 * plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop。
 */
export interface LhCollapseItemProps {
  /** 面板唯一标识（必填，作为展开态的键） */
  name: LhCollapseKey
  /** 标题（ReactNode，对齐 plus 的 #title 插槽） */
  title?: ReactNode
  /** 是否禁用（禁用项按钮原生 disabled，移出交互） */
  disabled?: boolean
  /** 面板内容 */
  children?: ReactNode
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * Collapse 父子组件上下文（CollapseItem 只需展开键组与切换函数）
 */
export interface LhCollapseContextValue {
  /** 当前展开的面板键组（归一为数组形态） */
  activeKeys: LhCollapseKey[]
  /** 切换一个面板的展开态（accordion 逻辑由 Collapse 内部处理） */
  toggle: (key: LhCollapseKey) => void
}

export type { LhCollapseKey }
